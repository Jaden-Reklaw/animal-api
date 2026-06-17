import { App } from 'aws-cdk-lib';
import { DataStack } from './stacks/DataStack';
import { LambdaStack } from './stacks/LambdaStack';
import { RestApiStack } from './stacks/RestApiStack';
import { AuthStack } from './stacks/AuthStack';
import { UIDeploymentStack } from './stacks/UIDeploymentStack';
import { MonitorStack } from './stacks/MonitorStack';

const app = new App();
const dataStack = new DataStack(app, 'DataStack');
const lambdaStack = new LambdaStack(app, 'LambdaStack', {
    animalsTable: dataStack.animalsTable
});
const authStack = new AuthStack(app, 'AuthStack', {
    photosBucket: dataStack.photosBucket
});
new RestApiStack(app, 'RestApiStack', {
    animalsLambdaIntegration: lambdaStack.animalsLambdaIntegration,
    userPool: authStack.userPool
});
new UIDeploymentStack(app, 'UIDeploymentStack');
new MonitorStack(app, 'MonitorStack');