import { CfnOutput, Stack, StackProps } from 'aws-cdk-lib'
import { CfnIdentityPool, CfnIdentityPoolRoleAttachment, CfnUserPoolGroup, UserPool, UserPoolClient } from 'aws-cdk-lib/aws-cognito';
import { Effect, FederatedPrincipal, PolicyStatement, Role } from 'aws-cdk-lib/aws-iam';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

interface AuthStackProps extends StackProps {
    photosBucket: IBucket;
}

export class AuthStack extends Stack {

    // Define properties for the user pool and user pool client
    public userPool: UserPool;
    private userPoolClient: UserPoolClient;
    private identityPool: CfnIdentityPool;
    private authenticatedRole: Role;
    private unauthenticatedRole: Role;
    private adminRole: Role;

    constructor(scope: Construct, id: string, props: AuthStackProps) {
        super(scope, id, props);

        // Create the user pool and user pool client when the stack is initialized
        this.createUserPool();
        this.createUserPoolClient();
        this.createIdentityPool();
        this.createRoles(props.photosBucket);
        this.attachRolesToIdentityPool();
        this.createAdminsGroup();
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
    // private createAdminGroup() {
    //     this.userPool.addGroup('AnimalAdmins', {
    //         groupName: 'admins'
    //     })
    // }

    /**
     * Create an admin group in the user pool. 
     * This group can be used to manage administrative users 
     * who have elevated permissions within the application.
     * L2 construct does not have a method for creating groups, so we use the underlying CfnUserPool to add a group to the user pool.
     */
    private createAdminsGroup() {
        new CfnUserPoolGroup(this, 'AnimalAdmins', {
            userPoolId: this.userPool.userPoolId,
            groupName: 'admins',
            roleArn: this.adminRole.roleArn
        })
    }

    /**
     * Create a Cognito Identity Pool for federated identities.
     * The identity pool allows users to obtain temporary AWS credentials 
     * after authenticating with the user pool. 
     * The identity pool is configured to allow unauthenticated identities and is linked to the user pool and user pool client. 
     * The identity pool ID is outputted as a CloudFormation output for easy reference.
     */
    private createIdentityPool() {
        this.identityPool = new CfnIdentityPool(this, 'AnimalIdentityPool', {
            allowUnauthenticatedIdentities: true,
            cognitoIdentityProviders: [
                {
                    clientId: this.userPoolClient.userPoolClientId,
                    providerName: this.userPool.userPoolProviderName
                }
            ]
        });

        // Output the identity pool ID as a CloudFormation output for easy reference
        new CfnOutput(this, 'AnimalIdentityPoolId', {
            value: this.identityPool.ref
        })
    }

    /**
     * Create IAM roles for authenticated and unauthenticated users, as well as an admin role.
     * The authenticated role is assumed by users who have authenticated with the user pool, while the unauthenticated role is assumed by users who have not authenticated.
     * The admin role is assumed by users who are part of the admin group in the user pool. 
     * These roles can be used to define permissions for different types of users within the application.
     */

    private createRoles(photosBucket: IBucket) {
        this.authenticatedRole = new Role(this, 'CognitoDefaultAuthenticatedRole', {
            assumedBy: new FederatedPrincipal('cognito-identity.amazonaws.com', {
                StringEquals: {
                    'cognito-identity.amazonaws.com:aud': this.identityPool.ref
                },
                'ForAnyValue:StringLike': {
                    'cognito-identity.amazonaws.com:amr': 'authenticated'
                }
            },
                'sts:AssumeRoleWithWebIdentity'
            )
        });

        this.unauthenticatedRole = new Role(this, 'CognitoDefaultUnauthenticatedRole', {
            assumedBy: new FederatedPrincipal('cognito-identity.amazonaws.com', {
                StringEquals: {
                    'cognito-identity.amazonaws.com:aud': this.identityPool.ref
                },
                'ForAnyValue:StringLike': {
                    'cognito-identity.amazonaws.com:amr': 'unauthenticated'
                }
            },
                'sts:AssumeRoleWithWebIdentity'
            )
        });

        this.adminRole = new Role(this, 'CognitoAdminRole', {
            assumedBy: new FederatedPrincipal('cognito-identity.amazonaws.com', {
                StringEquals: {
                    'cognito-identity.amazonaws.com:aud': this.identityPool.ref
                },
                'ForAnyValue:StringLike': {
                    'cognito-identity.amazonaws.com:amr': 'authenticated'
                }
            },
                'sts:AssumeRoleWithWebIdentity'
            )
        });

        this.adminRole.addToPolicy(new PolicyStatement({
            effect: Effect.ALLOW,
            actions: [
                's3:PutObject',
                's3:PutObjectAcl'
            ],
            resources: [photosBucket.bucketArn + '/*']
        }));
    }


    /**
     * Attach the authenticated, unauthenticated, and admin roles to the identity pool.
     * This allows users to assume the appropriate role based on their authentication status 
     * and group membership when they obtain temporary AWS credentials from the identity pool.
     */
    private attachRolesToIdentityPool() {
        new CfnIdentityPoolRoleAttachment(this, 'RolesAttachment', {
            identityPoolId: this.identityPool.ref,
            roles: {
                'authenticated': this.authenticatedRole.roleArn,
                'unauthenticated': this.unauthenticatedRole.roleArn
            },
            roleMappings: {
                adminsMapping: {
                    type: 'Token',
                    ambiguousRoleResolution: 'AuthenticatedRole',
                    identityProvider: `${this.userPool.userPoolProviderName}:${this.userPoolClient.userPoolClientId}`
                }
            }
        })
    }
}