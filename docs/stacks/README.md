# Stack Documentation

This directory documents each CDK stack in the animal API project and how resources are shared between stacks.

The CDK application is launched from `src/infra/Launcher.ts` through the command configured in `cdk.json`:

```json
{
  "app": "npx ts-node --prefer-ts-exts src/infra/Launcher.ts"
}
```

## Stack Order

```mermaid
flowchart TD
    Launcher["Launcher.ts"]
    DataStack["DataStack"]
    LambdaStack["LambdaStack"]
    AuthStack["AuthStack"]
    RestApiStack["RestApiStack"]
    UIDeploymentStack["UIDeploymentStack"]
    MonitorStack["MonitorStack"]

    Launcher --> DataStack
    Launcher --> LambdaStack
    Launcher --> AuthStack
    Launcher --> RestApiStack
    Launcher --> UIDeploymentStack
    Launcher --> MonitorStack

    DataStack -- "animalsTable" --> LambdaStack
    DataStack -- "photosBucket" --> AuthStack
    LambdaStack -- "animalsLambdaIntegration" --> RestApiStack
    AuthStack -- "userPool" --> RestApiStack
```

## Resource Sharing Summary

| Source stack | Shared resource | Consumer stack | Purpose |
| --- | --- | --- | --- |
| `DataStack` | `animalsTable` | `LambdaStack` | Gives the animals Lambda the DynamoDB table name and table ARN for runtime access and IAM permissions. |
| `DataStack` | `photosBucket` | `AuthStack` | Lets the admin Cognito role receive S3 write permissions for animal photos. |
| `LambdaStack` | `animalsLambdaIntegration` | `RestApiStack` | Connects API Gateway methods to the animals Lambda. |
| `AuthStack` | `userPool` | `RestApiStack` | Configures the Cognito user pool authorizer for protected API methods. |

## Stack Responsibilities

- [DataStack](./DataStack/README.md): Owns shared persistence and object storage.
- [LambdaStack](./LambdaStack/README.md): Builds the animals Lambda and grants table permissions.
- [AuthStack](./AuthStack/README.md): Builds Cognito user, identity, group, and role resources.
- [RestApiStack](./RestApiStack/README.md): Builds API Gateway and connects auth plus Lambda integration.
- [UIDeploymentStack](./UIDeploymentStack/README.md): Deploys frontend assets to S3 and serves them through CloudFront.
- [MonitorStack](./MonitorStack/README.md): Adds CloudWatch monitoring for API client errors.

## Design Pattern

The project uses constructor props to pass CDK resource interfaces between stacks. This keeps ownership clear:

- The stack that creates a resource owns its lifecycle.
- Consumer stacks receive only the resource reference they need.
- IAM permissions are granted close to the consuming resource.
- Runtime configuration, such as table names, is passed through Lambda environment variables.

