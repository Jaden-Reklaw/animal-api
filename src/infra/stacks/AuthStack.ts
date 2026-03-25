import { CfnOutput, Stack, StackProps } from 'aws-cdk-lib'
import { UserPool, UserPoolClient } from 'aws-cdk-lib/aws-cognito';
import { Construct } from 'constructs';


export class AuthStack extends Stack {

    // Define properties for the user pool and user pool client
    public userPool: UserPool;
    private userPoolClient: UserPoolClient;

    constructor(scope: Construct, id: string, props?: StackProps) {
        super(scope, id, props);

        // Create the user pool and user pool client when the stack is initialized
        this.createUserPool();
        this.createUserPoolClient();
        this.createAdminGroup();
    }

    /**
     * Create a Cognito User Pool for authentication. 
     * The user pool allows users to sign up and sign in using either their username or email. 
     * The user pool is configured to allow self-sign-up and supports both username and email as sign-in aliases. 
     * The user pool ID is outputted as a CloudFormation output for easy reference.
     */
    private createUserPool() {
        this.userPool = new UserPool(this, 'AnimalUserPool', {
            selfSignUpEnabled: true,
            signInAliases: {
                username: true,
                email: true
            }
        });

        // Output the user pool ID as a CloudFormation output for easy reference
        new CfnOutput(this, 'AnimalUserPoolId', {
            value: this.userPool.userPoolId
        })
    }

    /**
     * Create a Cognito User Pool Client for the user pool.
     * The user pool client is configured to support various authentication flows, 
     * including admin user password, custom, user password, and user SRP authentication flows. 
     * The user pool client ID is outputted as a CloudFormation output for easy reference.
     */
    private createUserPoolClient() {
        this.userPoolClient = this.userPool.addClient('AnimalUserPoolClient', {
            authFlows: {
                adminUserPassword: true,
                custom: true,
                userPassword: true,
                userSrp: true
            }
        });

        // Output the user pool client ID as a CloudFormation output for easy reference
        new CfnOutput(this, 'AnimalUserPoolClientId', {
            value: this.userPoolClient.userPoolClientId
        })
    }

    /**
     * Create an admin group in the user pool. 
     * This group can be used to manage administrative users 
     * who have elevated permissions within the application.
     * L2 construct does not have a method for creating groups, so we use the underlying CfnUserPool to add a group to the user pool.
     */
    private createAdminGroup() {
        this.userPool.addGroup('AnimalAdmins', {
            groupName: 'admins'
        })
    }

    /**
     * Create an admin group in the user pool. 
     * This group can be used to manage administrative users 
     * who have elevated permissions within the application.
     * L2 construct does not have a method for creating groups, so we use the underlying CfnUserPool to add a group to the user pool.
     */
    // private createAdminsGroup() {
    //     new CfnUserPoolGroup(this, 'SpaceAdmins', {
    //         userPoolId: this.userPool.userPoolId,
    //         groupName: 'admins'
    //     })
    // }
}