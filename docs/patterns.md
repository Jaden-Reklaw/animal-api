# Coding Patterns

This page captures the main project patterns as Mermaid diagrams. The diagrams are intended to stay close to the current CDK stacks and Lambda flow so they can be updated alongside code changes.

## 1. CDK Stack Layout

```mermaid
flowchart TD
    App["CDK App\nsrc/infra/Launcher.ts"]

    App --> DataStack["DataStack"]
    App --> LambdaStack["LambdaStack"]
    App --> AuthStack["AuthStack"]
    App --> RestApiStack["RestApiStack"]
    App --> UIDeploymentStack["UIDeploymentStack"]
    App --> MonitorStack["MonitorStack"]

    DataStack --> AnimalsTable["DynamoDB\nAnimalsTable"]
    DataStack --> PhotosBucket["S3\nAnimalPhotos"]

    DataStack -- "animalsTable" --> LambdaStack
    DataStack -- "photosBucket" --> AuthStack

    LambdaStack --> AnimalsLambda["Lambda\nAnimalsLambda"]
    LambdaStack -- "animalsLambdaIntegration" --> RestApiStack

    AuthStack --> UserPool["Cognito\nAnimalUserPool"]
    AuthStack --> IdentityPool["Cognito\nAnimalIdentityPool"]
    AuthStack -- "userPool" --> RestApiStack

    RestApiStack --> ApiGateway["API Gateway\nAnimalsApi"]
    MonitorStack --> ApiAlarm["CloudWatch Alarm\nAnimalsApi4xxAlarm"]
```

## 2. API Request Lifecycle

```mermaid
sequenceDiagram
    participant Client
    participant Api as API Gateway /animals
    participant Authorizer as Cognito Authorizer
    participant Lambda as Animals Lambda
    participant DynamoDB as Animals Table

    Client->>Api: GET, POST, PUT, or DELETE /animals
    Api->>Authorizer: Validate Authorization header
    Authorizer-->>Api: Allow authenticated request
    Api->>Lambda: Proxy event
    Lambda->>DynamoDB: Read or write animal data
    DynamoDB-->>Lambda: Result
    Lambda-->>Api: APIGatewayProxyResult
    Api-->>Client: JSON response with CORS headers
```

## 3. Lambda Handler Pattern

```mermaid
flowchart TD
    Event["APIGatewayProxyEvent"] --> Handler["handler.ts"]
    Handler --> Method{"event.httpMethod"}

    Method -- "GET with id" --> GetAnimal["getAnimal(event, ddbDocClient)"]
    Method -- "GET without id" --> GetAnimals["getAnimals(ddbDocClient)"]
    Method -- "POST" --> PostAnimal["postAnimal(event, ddbDocClient)"]
    Method -- "PUT" --> UpdateAnimal["updateAnimal(event, ddbDocClient)"]
    Method -- "DELETE" --> DeleteAnimal["deleteAnimal(event, ddbDocClient)"]
    Method -- "Unknown" --> BadRequest["400 unknown method"]

    GetAnimal --> Response["APIGatewayProxyResult"]
    GetAnimals --> Response
    PostAnimal --> Response
    UpdateAnimal --> Response
    DeleteAnimal --> Response
    BadRequest --> Response

    Handler --> ErrorType{"Caught error type"}
    ErrorType -- "MissingFieldError" --> Validation400["400 validation response"]
    ErrorType -- "JSONError" --> Json400["400 JSON response"]
    ErrorType -- "Other error" --> Server500["500 server response"]

    Validation400 --> Response
    Json400 --> Response
    Server500 --> Response
    Response --> Cors["addCorsHeader(response)"]
    Cors --> Return["Return response"]
```

## 4. Auth And Admin Permission Flow

```mermaid
flowchart TD
    User["User"] --> UserPool["Cognito User Pool"]
    UserPool --> Token["JWT access/id token"]
    Token --> ApiGateway["API Gateway\nAuthorization header"]
    ApiGateway --> Authorizer["Cognito User Pools Authorizer"]
    Authorizer --> AnimalsLambda["Animals Lambda"]

    UserPool --> AdminsGroup["admins group"]
    AdminsGroup --> AdminRole["CognitoAdminRole"]
    AdminRole --> S3Write["S3 photo upload permissions"]

    AnimalsLambda --> DeletePath{"DELETE /animals"}
    DeletePath --> GroupCheck["hasAdminGroup(event)"]
    GroupCheck -- "admin claim present" --> DeleteItem["DeleteCommand\nDynamoDB"]
    GroupCheck -- "admin claim missing" --> Unauthorized["401 unauthorized response"]
```

## 5. Monitoring And Alarm Flow

```mermaid
flowchart LR
    Client["Client requests"] --> ApiGateway["AnimalsApi"]
    ApiGateway --> Metric["AWS/ApiGateway\n4XXError metric"]
    Metric --> Alarm["CloudWatch Alarm\nAnimalsApi4xxAlarm"]

    Alarm --> Rule{"1 minute sum >= 5"}
    Rule -- "true" --> AlarmState["ALARM state"]
    Rule -- "false" --> OkState["OK state"]

    MonitorStack["MonitorStack"] --> Alarm
    Alarm -. "watches ApiName=AnimalsApi" .-> ApiGateway
```
