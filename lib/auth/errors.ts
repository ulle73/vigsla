export class NotAuthenticatedError extends Error {
  constructor(message = "Du behöver vara inloggad för att fortsätta.") {
    super(message);
    this.name = "NotAuthenticatedError";
  }
}

export class NotAMemberError extends Error {
  constructor(message = "Du har inte tillgång till det här bröllopet.") {
    super(message);
    this.name = "NotAMemberError";
  }
}

export class ForbiddenError extends Error {
  constructor(message = "Du har inte behörighet att göra den här åtgärden.") {
    super(message);
    this.name = "ForbiddenError";
  }
}
