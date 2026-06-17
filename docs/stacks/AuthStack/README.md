# AuthStack

`AuthStack` builds the Cognito authentication and authorization resources used by the API and photo upload flow.

Source file: `src/infra/stacks/AuthStack.ts`

## Resources Built

| Resource | CDK construct | Purpose |
| --- | --- | --- |
| `AnimalUserPool` | `aws-cognito.UserPool` | Allows users to sign up and sign in. |
| `AnimalUserPoolClient` | `UserPoolClient` | Enables configured Cognito auth flows for app clients. |
| `AnimalIdentityPool` | `CfnIdentityPool` | Exchanges Cognito authentication for AWS credentials. |
| `CognitoDefaultAuthenticatedRole` | `aws-iam.Role` | Default role for authenticated identities. |
| `CognitoDefaultUnauthenticatedRole` | `aws-iam.Role` | Default role for unauthenticated identities. |
| `CognitoAdminRole` | `aws-iam.Role` | Admin role with S3 write permissions. |
| `AnimalAdmins` | `CfnUserPoolGroup` | Cognito group that maps users to the admin role. |
| `RolesAttachment` | `CfnIdentityPoolRoleAttachment` | Connects identity pool roles and role mappings. |
| `AnimalUserPoolId` | `CfnOutput` | Outputs the user pool id. |
| `AnimalUserPoolClientId` | `CfnOutput` | Outputs the user pool client id. |
| `AnimalIdentityPoolId` | `CfnOutput` | Outputs the identity pool id. |

## Inputs

```ts
interface AuthStackProps extends StackProps {
    photosBucket: IBucket;
}
```

`photosBucket` is created by `DataStack` and passed in through `Launcher.ts`.

## How It Is Built

The constructor calls private builder methods in this order:

1. `createUserPool()`
2. `createUserPoolClient()`
3. `createIdentityPool()`
4. `createRoles(props.photosBucket)`
5. `attachRolesToIdentityPool()`
6. `createAdminsGroup()`

This order matters because later resources depend on ids or ARNs created by earlier resources.

## User Pool

The user pool:

- Enables self sign-up.
- Allows username sign-in.
- Allows email sign-in.
- Outputs the user pool id as `AnimalUserPoolId`.

## User Pool Client

The user pool client enables these auth flows:

- `adminUserPassword`
- `custom`
- `userPassword`
- `userSrp`

The client id is output as `AnimalUserPoolClientId`.

## Identity Pool And Roles

The identity pool:

- Allows unauthenticated identities.
- Uses the user pool client as a Cognito identity provider.
- Outputs the identity pool id as `AnimalIdentityPoolId`.

The stack creates three roles:

- Authenticated role for signed-in users.
- Unauthenticated role for guest identities.
- Admin role for signed-in users who belong to the `admins` group.

The admin role receives:

```ts
actions: [
    's3:PutObject',
    's3:PutObjectAcl'
]
```

against:

```ts
photosBucket.bucketArn + '/*'
```

## Public Properties

```ts
public userPool: UserPool;
```

This property allows `RestApiStack` to configure its Cognito user pools authorizer.

## Shared With Other Stacks

| Shared resource | Consumer | How it is used |
| --- | --- | --- |
| `userPool` | `RestApiStack` | Used by `CognitoUserPoolsAuthorizer` to protect API Gateway methods. |

## Resources Consumed From Other Stacks

| Consumed resource | Source | How it is used |
| --- | --- | --- |
| `photosBucket` | `DataStack` | Used to scope S3 write permissions for the admin role. |

## Dependency Flow

```mermaid
flowchart TD
    DataStack["DataStack"]
    PhotosBucket["AnimalPhotos bucket"]
    AuthStack["AuthStack"]
    UserPool["AnimalUserPool"]
    Client["AnimalUserPoolClient"]
    IdentityPool["AnimalIdentityPool"]
    Roles["Authenticated, unauthenticated, and admin roles"]
    AdminGroup["admins group"]
    RestApiStack["RestApiStack"]

    DataStack --> PhotosBucket
    PhotosBucket -- "bucketArn for S3 policy" --> AuthStack
    AuthStack --> UserPool
    UserPool --> Client
    Client --> IdentityPool
    IdentityPool --> Roles
    Roles --> AdminGroup
    UserPool -- "IUserPool" --> RestApiStack
```

## Authorization Pattern

API authentication is handled at API Gateway by a Cognito user pools authorizer. Admin behavior is handled inside the Lambda flow by checking group claims, for example before allowing `DELETE /animals`.

