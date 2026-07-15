export interface EnterpriseAccountRoleDialogRequest {
  requestId: number;
  accountId: string;
}

export class EnterpriseAccountRoleDialogRequestGuard {
  private requestId = 0;
  private accountId: string | undefined;

  open(accountId: string): EnterpriseAccountRoleDialogRequest {
    this.requestId += 1;
    this.accountId = accountId;
    return { requestId: this.requestId, accountId };
  }

  current() {
    return this.accountId === undefined
      ? undefined
      : { requestId: this.requestId, accountId: this.accountId };
  }

  close() {
    this.requestId += 1;
    this.accountId = undefined;
  }

  isCurrent(request: EnterpriseAccountRoleDialogRequest) {
    return this.requestId === request.requestId && this.accountId === request.accountId;
  }
}
