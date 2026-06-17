# LambdaStack

`LambdaStack` builds the Lambda function that handles all `/animals` API operations and exposes an API Gateway integration for other stacks.

Source file: `src/infra/stacks/LambdaStack.ts`

## Resources Built

| Resource | CDK construct | Purpose |
| --- | --- | --- |
| `AnimalsLambda` | `aws-lambda-nodejs.NodejsFunction` | Runs the TypeScript animals API handler. |
| DynamoDB policy | `aws-iam.PolicyStatement` | Grants the Lambda permission to read and write the animals table. |
| `animalsLambdaIntegration` | `aws-apigateway.LambdaIntegration` | Lets API Gateway call the Lambda. |

## Inputs

```ts
interface LambdaStackProps extends StackProps {
    animalsTable: ITable;
}
```

`animalsTable` is created by `DataStack` and passed in through `Launcher.ts`.

## How It Is Built

1. The stack receives `animalsTable` from `DataStack`.
2. It creates a `NodejsFunction` named `AnimalsLambda`.
3. The function uses the `NODEJS_22_X` runtime.
4. The function entry file is `src/services/animals/handler.ts`.
5. The Lambda handler export is named `handler`.
6. The DynamoDB table name is passed to the function as the `TABLE_NAME` environment variable.
7. The stack adds an IAM policy to the Lambda role.
8. The policy permits `PutItem`, `Scan`, `GetItem`, `UpdateItem`, and `DeleteItem` against the shared table ARN.
9. The stack creates a `LambdaIntegration` around the function.
10. The integration is exposed as `animalsLambdaIntegration`.

## Public Properties

```ts
public readonly animalsLambdaIntegration: LambdaIntegration;
```

This property allows `RestApiStack` to attach API Gateway methods to the Lambda without needing direct ownership of the Lambda construct.

## Shared With Other Stacks

| Shared resource | Consumer | How it is used |
| --- | --- | --- |
| `animalsLambdaIntegration` | `RestApiStack` | Used as the integration target for `GET`, `POST`, `PUT`, and `DELETE` methods on `/animals`. |

## Resources Consumed From Other Stacks

| Consumed resource | Source | How it is used |
| --- | --- | --- |
| `animalsTable` | `DataStack` | Supplies the table name for runtime access and the table ARN for IAM permissions. |

## Dependency Flow

```mermaid
flowchart LR
    DataStack["DataStack"]
    AnimalsTable["AnimalsTable"]
    LambdaStack["LambdaStack"]
    AnimalsLambda["AnimalsLambda"]
    Integration["LambdaIntegration"]
    RestApiStack["RestApiStack"]

    DataStack --> AnimalsTable
    AnimalsTable -- "tableName + tableArn" --> LambdaStack
    LambdaStack --> AnimalsLambda
    AnimalsLambda --> Integration
    Integration --> RestApiStack
```

## Runtime Pattern

The Lambda handler creates a DynamoDB document client and branches on `event.httpMethod`:

- `GET` without `id`: scans all animals.
- `GET` with `id`: reads one animal.
- `POST`: parses and validates the request body, creates an id, and writes an animal.
- `PUT`: updates fields on an existing animal.
- `DELETE`: checks admin group membership before deleting.

All responses pass through `addCorsHeader(response)` before returning.

