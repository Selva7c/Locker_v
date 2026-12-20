/**
 * Firestore Security Rules Behavioral Test Specification (TDD)
 * Documents required ALLOW and DENY assertions for ShotScript Studio collections.
 */

export interface RuleTestCase {
  name: string;
  actor: 'anonymous' | 'owner_verified' | 'owner_unverified' | 'other_user';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  expected: 'ALLOW' | 'DENY';
  rationale: string;
}

export const FIRESTORE_RULE_TESTS: RuleTestCase[] = [
  {
    name: 'Anonymous user cannot read packages',
    actor: 'anonymous',
    operation: 'list',
    path: '/users/alice/packages',
    expected: 'DENY',
    rationale: 'All Firestore paths require verified authentication.',
  },
  {
    name: 'Unverified email user cannot create folder',
    actor: 'owner_unverified',
    operation: 'create',
    path: '/users/alice/folders/f1',
    expected: 'DENY',
    rationale: 'Requires request.auth.token.email_verified == true.',
  },
  {
    name: 'Other user cannot read Alice packages',
    actor: 'other_user',
    operation: 'get',
    path: '/users/alice/packages/locker',
    expected: 'DENY',
    rationale: 'Strict tenant isolation: request.auth.uid == userId.',
  },
  {
    name: 'Alice cannot list /users root collection',
    actor: 'owner_verified',
    operation: 'list',
    path: '/users',
    expected: 'DENY',
    rationale: 'Prevents PII/email enumeration across accounts.',
  },
  {
    name: 'Alice can create valid folder with server timestamp',
    actor: 'owner_verified',
    operation: 'create',
    path: '/users/alice/folders/sci_fi',
    expected: 'ALLOW',
    rationale: 'Matches ownerId, valid ID regex, allowed accent enum, and request.time.',
  },
  {
    name: 'Alice cannot mutate immutable revision snapshot',
    actor: 'owner_verified',
    operation: 'update',
    path: '/users/alice/packages/locker/revisions/rev_1',
    expected: 'DENY',
    rationale: 'Revisions are append-only snapshots for reliable audit history.',
  },
  {
    name: 'Alice cannot exceed 450KB payloadJson size',
    actor: 'owner_verified',
    operation: 'create',
    path: '/users/alice/packages/huge_doc',
    expected: 'DENY',
    rationale: 'Prevents binary/base64 bloat and 1MB Firestore document exhaustion.',
  },
  {
    name: 'Alice can move package between folders via allowed update keys',
    actor: 'owner_verified',
    operation: 'update',
    path: '/users/alice/packages/locker',
    expected: 'ALLOW',
    rationale: 'Only folderId and updatedAt change; id, ownerId, createdAt stay immutable.',
  },
];
