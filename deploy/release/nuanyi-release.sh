#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="${NUNYI_ROOT_DIR:-/srv/nuanyi}"
SOURCE_REPO="${NUNYI_SOURCE_REPO:-$ROOT_DIR/live}"
RELEASES_DIR="$ROOT_DIR/releases"
DEPENDENCY_CACHE_DIR="$ROOT_DIR/dependency-cache"
LOCK_FILE="${NUNYI_RELEASE_LOCK_FILE:-/run/lock/nuanyi-release.lock}"

usage() {
  cat <<'EOF'
Usage:
  nuanyi-release deploy <api|enterprise|admin|marketing|all> <commit> [--migrate]
  nuanyi-release rollback <api|enterprise|admin|marketing|all> <release-directory>
  nuanyi-release preflight <api|enterprise|admin|marketing|all>
  nuanyi-release status

The command must run as root on the demo server. Failed releases are retained.
EOF
}

require_root() {
  if [[ "${EUID}" -ne 0 ]]; then
    echo "nuanyi-release must run as root" >&2
    exit 1
  fi
}

require_source_repo() {
  if [[ ! -e "$SOURCE_REPO/.git" ]]; then
    echo "Missing source repository at $SOURCE_REPO" >&2
    exit 1
  fi
}

as_nuanyi() {
  runuser -u nuanyi -- "$@"
}

as_nuanyi_in() {
  local working_directory="$1"
  local home_directory
  shift
  home_directory="$(getent passwd nuanyi | cut -d: -f6)"
  runuser -u nuanyi -- env HOME="$home_directory" CI=true bash -c 'cd "$1"; shift; exec "$@"' -- "$working_directory" "$@"
}

release_link_for() {
  case "$1" in
    api) printf '%s\n' "$ROOT_DIR/api-live" ;;
    enterprise) printf '%s\n' "$ROOT_DIR/enterprise-live" ;;
    admin) printf '%s\n' "$ROOT_DIR/admin-live" ;;
    marketing) printf '%s\n' "$ROOT_DIR/marketing-live" ;;
    *) return 1 ;;
  esac
}

service_for_target() {
  case "$1" in
    api) printf '%s\n' 'nuanyi-api.service' ;;
    enterprise) printf '%s\n' 'nuanyi-enterprise.service' ;;
    admin) printf '%s\n' 'nuanyi-admin.service' ;;
    *) return 1 ;;
  esac
}

current_release_for() {
  local target="$1"
  local link_path
  link_path="$(release_link_for "$target")"

  if [[ -L "$link_path" ]]; then
    readlink -f "$link_path"
  else
    printf '%s\n' "$SOURCE_REPO"
  fi
}

release_id_for() {
  local commit="$1"
  printf '%s-%s' "$(date +%Y%m%d-%H%M%S)" "${commit:0:8}"
}

validate_target() {
  case "$1" in
    api|enterprise|admin|marketing|all) ;;
    *) echo "Unknown deployment target: $1" >&2; exit 1 ;;
  esac
}

preflight_target() {
  local target="$1"

  require_source_repo
  validate_target "$target"
  id -u nuanyi >/dev/null
  command -v curl >/dev/null
  command -v tar >/dev/null
  command -v sha256sum >/dev/null
  as_nuanyi_in "$SOURCE_REPO" node --version >/dev/null
  as_nuanyi_in "$SOURCE_REPO" pnpm --version >/dev/null
  test -w "$ROOT_DIR"
  test -r "$ROOT_DIR/releases"

  case "$target" in
    api)
      test -r /etc/nuanyi/api.env
      systemctl show nuanyi-api.service -p WorkingDirectory --value | grep -Fx "$ROOT_DIR/api-live" >/dev/null
      ;;
    enterprise)
      test -r /etc/nuanyi/enterprise.env
      systemctl show nuanyi-enterprise.service -p WorkingDirectory --value | grep -Fx "$ROOT_DIR/enterprise-live" >/dev/null
      ;;
    admin)
      test -r /etc/nuanyi/admin.env
      systemctl show nuanyi-admin.service -p WorkingDirectory --value | grep -Fx "$ROOT_DIR/admin-live" >/dev/null
      ;;
    marketing)
      nginx -T 2>/dev/null | grep -F "root $ROOT_DIR/marketing-live;" >/dev/null
      ;;
    all)
      preflight_target api
      preflight_target enterprise
      preflight_target admin
      preflight_target marketing
      ;;
  esac
}

build_target() {
  local release_dir="$1"
  local target="$2"

  case "$target" in
    api) as_nuanyi_in "$release_dir" pnpm --filter @nuanyi/api build ;;
    enterprise) as_nuanyi_in "$release_dir" pnpm --filter @nuanyi/enterprise-web build ;;
    admin) as_nuanyi_in "$release_dir" pnpm --filter @nuanyi/admin-web build ;;
    marketing)
      as_nuanyi_in "$release_dir" pnpm --filter @nuanyi/marketing-web build
      test -f "$release_dir/apps/marketing-web/dist/index.html"
      ;;
    all)
      build_target "$release_dir" api
      build_target "$release_dir" enterprise
      build_target "$release_dir" admin
      build_target "$release_dir" marketing
      ;;
    *) echo "Unknown deployment target: $target" >&2; exit 1 ;;
  esac
}

dependency_cache_path() {
  local release_dir="$1"
  local lock_hash node_version

  lock_hash="$(sha256sum "$release_dir/pnpm-lock.yaml" | awk '{print $1}')"
  node_version="$(as_nuanyi_in "$release_dir" node --version | tr -d 'v')"
  printf '%s/%s-node-%s\n' "$DEPENDENCY_CACHE_DIR" "$lock_hash" "$node_version"
}

populate_dependency_cache() {
  local cache_path="$1"
  local release_dir="$2"

  as_nuanyi mkdir -p "$cache_path"
  as_nuanyi cp -al "$release_dir/node_modules" "$cache_path/node_modules"
}

install_dependencies() {
  local release_dir="$1"
  local cache_path

  cache_path="$(dependency_cache_path "$release_dir")"
  if [[ -d "$cache_path/node_modules" ]]; then
    as_nuanyi cp -al "$cache_path/node_modules" "$release_dir/node_modules"
    echo "Reused dependency cache $(basename "$cache_path")"
    return
  fi

  as_nuanyi_in "$release_dir" pnpm install --frozen-lockfile
  populate_dependency_cache "$cache_path" "$release_dir"
}

prepare_next_cache() {
  local previous_release="$1"
  local release_dir="$2"
  local app_name="$3"
  local source_cache="$previous_release/apps/$app_name/.next/cache"
  local target_next_dir="$release_dir/apps/$app_name/.next"

  if [[ -d "$source_cache" ]]; then
    as_nuanyi mkdir -p "$target_next_dir"
    as_nuanyi cp -a "$source_cache" "$target_next_dir/cache"
  fi
}

switch_link() {
  local link_path="$1"
  local target_path="$2"
  local next_link="${link_path}.next"

  ln -s "$target_path" "$next_link"
  mv -Tf "$next_link" "$link_path"
}

switch_target_to_release() {
  local target="$1"
  local release_dir="$2"
  local link_path
  link_path="$(release_link_for "$target")"

  case "$target" in
    marketing) switch_link "$link_path" "$release_dir/apps/marketing-web/dist" ;;
    *) switch_link "$link_path" "$release_dir" ;;
  esac
}

wait_for_http() {
  local url="$1"
  local attempts="${2:-15}"

  for ((attempt = 1; attempt <= attempts; attempt += 1)); do
    if curl -fsS --max-time 10 -o /dev/null "$url"; then
      return
    fi
    sleep 1
  done

  echo "Health check failed: $url" >&2
  return 1
}

restart_and_check_target() {
  local target="$1"
  local service

  case "$target" in
    marketing)
      nginx -t
      systemctl reload nginx
      curl -kfsS --max-time 10 --resolve www.alexlf.ccwu.cc:443:127.0.0.1 \
        -o /dev/null https://www.alexlf.ccwu.cc/
      ;;
    api)
      service="$(service_for_target "$target")"
      systemctl restart "$service"
      wait_for_http 'http://127.0.0.1:3001/api/v1/health'
      ;;
    enterprise)
      service="$(service_for_target "$target")"
      systemctl restart "$service"
      wait_for_http 'http://127.0.0.1:3002/login'
      ;;
    admin)
      service="$(service_for_target "$target")"
      systemctl restart "$service"
      wait_for_http 'http://127.0.0.1:3003/login'
      ;;
    all)
      restart_and_check_target api
      restart_and_check_target enterprise
      restart_and_check_target admin
      restart_and_check_target marketing
      ;;
  esac
}

run_migrations() {
  local release_dir="$1"

  set -a
  source /etc/nuanyi/api.env
  set +a
  as_nuanyi_in "$release_dir" env DATABASE_URL="$DATABASE_URL" pnpm db:deploy
}

targets_for() {
  if [[ "$1" == 'all' ]]; then
    printf '%s\n' api enterprise admin marketing
  else
    printf '%s\n' "$1"
  fi
}

restore_targets() {
  local target="$1"
  local api_previous="$2"
  local enterprise_previous="$3"
  local admin_previous="$4"
  local marketing_previous="$5"

  case "$target" in
    api) switch_target_to_release api "$api_previous" ;;
    enterprise) switch_target_to_release enterprise "$enterprise_previous" ;;
    admin) switch_target_to_release admin "$admin_previous" ;;
    marketing) switch_target_to_release marketing "$marketing_previous" ;;
    all)
      switch_target_to_release api "$api_previous"
      switch_target_to_release enterprise "$enterprise_previous"
      switch_target_to_release admin "$admin_previous"
      switch_target_to_release marketing "$marketing_previous"
      ;;
  esac
}

deploy() {
  local target="$1"
  local requested_commit="$2"
  local migrate="$3"
  local api_previous enterprise_previous admin_previous marketing_previous commit release_dir

  preflight_target "$target"
  api_previous="$(current_release_for api)"
  enterprise_previous="$(current_release_for enterprise)"
  admin_previous="$(current_release_for admin)"
  marketing_previous="$(current_release_for marketing)"
  as_nuanyi git -C "$SOURCE_REPO" fetch origin main
  commit="$(as_nuanyi git -C "$SOURCE_REPO" rev-parse "${requested_commit}^{commit}")"
  if ! as_nuanyi git -C "$SOURCE_REPO" merge-base --is-ancestor "$commit" origin/main; then
    echo "Commit is not reachable from origin/main: $commit" >&2
    exit 1
  fi

  release_dir="$RELEASES_DIR/$(release_id_for "$commit")"
  as_nuanyi git -C "$SOURCE_REPO" worktree add --detach "$release_dir" "$commit"
  install_dependencies "$release_dir"

  if [[ "$target" == 'enterprise' || "$target" == 'all' ]]; then
    prepare_next_cache "$enterprise_previous" "$release_dir" enterprise-web
  fi
  if [[ "$target" == 'admin' || "$target" == 'all' ]]; then
    prepare_next_cache "$admin_previous" "$release_dir" admin-web
  fi

  build_target "$release_dir" "$target"
  if [[ "$migrate" == 'true' ]]; then
    run_migrations "$release_dir"
  fi

  while IFS= read -r deploy_target; do
    switch_target_to_release "$deploy_target" "$release_dir"
  done < <(targets_for "$target")

  if ! restart_and_check_target "$target"; then
    echo 'Release failed health checks; restoring previous live links' >&2
    restore_targets "$target" "$api_previous" "$enterprise_previous" "$admin_previous" "$marketing_previous"
    restart_and_check_target "$target" || true
    exit 1
  fi

  echo "Released target=$target commit=${commit:0:8} release=$release_dir"
}

rollback() {
  local target="$1"
  local release_dir="$2"

  require_source_repo
  if [[ ! -e "$release_dir/.git" ]]; then
    echo "Invalid release directory: $release_dir" >&2
    exit 1
  fi

  while IFS= read -r rollback_target; do
    case "$rollback_target" in
      marketing) test -f "$release_dir/apps/marketing-web/dist/index.html" ;;
    esac
    switch_target_to_release "$rollback_target" "$release_dir"
  done < <(targets_for "$target")
  restart_and_check_target "$target"
  echo "Rolled back target=$target release=$release_dir"
}

status() {
  require_source_repo
  for target in api enterprise admin marketing; do
    printf '%s=%s\n' "$target" "$(current_release_for "$target")"
  done
  printf 'source=%s\n' "$SOURCE_REPO"
  printf 'source-commit=%s\n' "$(as_nuanyi git -C "$SOURCE_REPO" rev-parse --short HEAD)"
  systemctl is-active nuanyi-api.service nuanyi-enterprise.service nuanyi-admin.service nginx
}

main() {
  require_root
  mkdir -p "$(dirname "$LOCK_FILE")"
  exec 9>"$LOCK_FILE"
  flock -n 9 || { echo 'Another release is already running' >&2; exit 1; }

  case "${1:-}" in
    deploy)
      [[ $# -ge 3 && $# -le 4 ]] || { usage >&2; exit 1; }
      local migrate='false'
      if [[ "${4:-}" == '--migrate' ]]; then migrate='true'; elif [[ $# -eq 4 ]]; then usage >&2; exit 1; fi
      deploy "$2" "$3" "$migrate"
      ;;
    rollback)
      [[ $# -eq 3 ]] || { usage >&2; exit 1; }
      rollback "$2" "$3"
      ;;
    preflight)
      [[ $# -eq 2 ]] || { usage >&2; exit 1; }
      preflight_target "$2"
      echo "Preflight passed for target=$2"
      ;;
    status) [[ $# -eq 1 ]] || { usage >&2; exit 1; }; status ;;
    *) usage >&2; exit 1 ;;
  esac
}

main "$@"
