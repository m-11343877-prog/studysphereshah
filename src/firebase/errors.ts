// src/firebase/errors.ts

export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write';
  requestResourceData?: any;
};

/**
 * A custom error class for Firestore permission errors that includes
 * additional context about the failed request.
 */
export class FirestorePermissionError extends Error {
  public readonly context: SecurityRuleContext;

  constructor(context: SecurityRuleContext) {
    const detailedMessage = `FirestoreError: Missing or insufficient permissions: The following request was denied by Firestore Security Rules:\n${JSON.stringify(context, null, 2)}`;
    
    super(detailedMessage);
    this.name = 'FirestorePermissionError';
    this.context = context;

    // This is necessary for custom errors to work correctly in TypeScript
    Object.setPrototypeOf(this, FirestorePermissionError.prototype);
  }
}
