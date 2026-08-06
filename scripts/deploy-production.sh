#!/usr/bin/env bash
set -Eeuo pipefail

SERVER_HOST="${NUNYI_SERVER_HOST:-root@38.54.88.144}"
SSH_KEY="${NUNYI_SSH_KEY:-$HOME/.ssh/nuanyi_demo_rsa}"
REMOTE_RELEASE_SCRIPT='/usr/local/sbin/nuanyi-release'
REMOTE_NGINX_CONFIG='/etc/nginx/sites-enabled/nuanyi-demo'

usage() {
  cat <<'EOF'
Usage:
  scripts/deploy-production.sh bootstrap
  scripts/deploy-production.sh deploy <api|enterprise|admin|marketing|all> [--migrate]
  scripts/deploy-production.sh rollback <api|enterprise|admin|marketing|all> <release-directory>
  scripts/deploy-production.sh preflight <api|enterprise|admin|marketing|all>
  scripts/deploy-production.sh status
EOF
}

ssh_server() { ssh -i "$SSH_KEY" -o IdentitiesOnly=yes -o ConnectTimeout=30 "$SERVER_HOST" "$@"; }
copy_to_server() { scp -i "$SSH_KEY" -o IdentitiesOnly=yes "$1" "$SERVER_HOST:$2"; }

require_ssh_key() {
  if [[ ! -r "$SSH_KEY" ]]; then
    echo "SSH key is not readable: $SSH_KEY" >&2
    exit 1
  fi
}

install_release_assets() {
  install_release_script
  copy_to_server deploy/systemd/nuanyi-api.service /tmp/nuanyi-api.service
  copy_to_server deploy/systemd/nuanyi-enterprise.service /tmp/nuanyi-enterprise.service
  copy_to_server deploy/systemd/nuanyi-admin.service /tmp/nuanyi-admin.service
  ssh_server 'install -m 0644 /tmp/nuanyi-api.service /etc/systemd/system/nuanyi-api.service && install -m 0644 /tmp/nuanyi-enterprise.service /etc/systemd/system/nuanyi-enterprise.service && install -m 0644 /tmp/nuanyi-admin.service /etc/systemd/system/nuanyi-admin.service && systemctl daemon-reload'
}

install_release_script() {
  copy_to_server deploy/release/nuanyi-release.sh /tmp/nuanyi-release
  ssh_server 'install -m 0755 /tmp/nuanyi-release /usr/local/sbin/nuanyi-release'
}

install_runtime_unit() {
  local target="$1"

  case "$target" in
    api)
      copy_to_server deploy/systemd/nuanyi-api.service /tmp/nuanyi-api.service
      ssh_server 'install -m 0644 /tmp/nuanyi-api.service /etc/systemd/system/nuanyi-api.service && systemctl daemon-reload'
      ;;
    enterprise)
      copy_to_server deploy/systemd/nuanyi-enterprise.service /tmp/nuanyi-enterprise.service
      ssh_server 'install -m 0644 /tmp/nuanyi-enterprise.service /etc/systemd/system/nuanyi-enterprise.service && systemctl daemon-reload'
      ;;
    admin)
      copy_to_server deploy/systemd/nuanyi-admin.service /tmp/nuanyi-admin.service
      ssh_server 'install -m 0644 /tmp/nuanyi-admin.service /etc/systemd/system/nuanyi-admin.service && systemctl daemon-reload'
      ;;
    marketing) ;;
    all)
      install_runtime_unit api
      install_runtime_unit enterprise
      install_runtime_unit admin
      ;;
  esac
}

require_main_at_origin() {
  [[ -z "$(git status --porcelain)" ]] || { echo 'Working tree is not clean; commit or stash changes before deployment.' >&2; exit 1; }
  [[ "$(git branch --show-current)" == 'main' ]] || { echo 'Deployment must start from main.' >&2; exit 1; }
  [[ "$(git rev-parse HEAD)" == "$(git rev-parse origin/main)" ]] || { echo 'Local main differs from origin/main; push first.' >&2; exit 1; }
}

bootstrap() {
  require_ssh_key
  install_release_assets
  copy_to_server deploy/nginx/nuanyi-demo.conf /tmp/nuanyi-demo
  ssh_server "install -m 0644 /tmp/nuanyi-demo $REMOTE_NGINX_CONFIG && nginx -t && systemctl reload nginx && $REMOTE_RELEASE_SCRIPT status"
}

deploy() {
  local target="$1" migrate="${2:-}" commit
  require_ssh_key
  require_main_at_origin
  install_release_script
  install_runtime_unit "$target"
  commit="$(git rev-parse HEAD)"
  ssh_server "$REMOTE_RELEASE_SCRIPT preflight $target"
  ssh_server "$REMOTE_RELEASE_SCRIPT deploy $target $commit $migrate"
}

main() {
  case "${1:-}" in
    bootstrap) [[ $# -eq 1 ]] || { usage >&2; exit 1; }; bootstrap ;;
    deploy) [[ $# -ge 2 && $# -le 3 ]] || { usage >&2; exit 1; }; deploy "$2" "${3:-}" ;;
    rollback) [[ $# -eq 3 ]] || { usage >&2; exit 1; }; require_ssh_key; install_release_script; ssh_server "$REMOTE_RELEASE_SCRIPT rollback $2 $3" ;;
    preflight) [[ $# -eq 2 ]] || { usage >&2; exit 1; }; require_ssh_key; ssh_server "$REMOTE_RELEASE_SCRIPT preflight $2" ;;
    status) [[ $# -eq 1 ]] || { usage >&2; exit 1; }; require_ssh_key; ssh_server "$REMOTE_RELEASE_SCRIPT status" ;;
    *) usage >&2; exit 1 ;;
  esac
}

main "$@"
