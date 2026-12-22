@description('Azure region for all resources.')
param location string = resourceGroup().location

@description('Base name used for App Service and SQL resources.')
param appName string = 'learning-academy-hub'

@description('App Service plan SKU. F1 is Free; use B1 or higher for production.')
param appServiceSku string = 'F1'

@description('SQL SKU mode: Free, Basic, or S0.')
@allowed([
  'Free'
  'Basic'
  'S0'
])
param sqlSku string = 'Free'

@description('SQL administrator login.')
param sqlAdminLogin string = 'lahadmin'

@secure()
@description('SQL administrator password.')
param sqlAdminPassword string

var planName = '${appName}-plan'
var webAppName = '${appName}-app'
var sqlServerName = '${appName}-sql'
var sqlDbName = '${appName}-db'

resource plan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: planName
  location: location
  kind: 'linux'
  sku: {
    name: appServiceSku
  }
  properties: {
    reserved: true
  }
}

resource web 'Microsoft.Web/sites@2023-12-01' = {
  name: webAppName
  location: location
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'NODE|22-lts'
      appSettings: [
        {
          name: 'WEBSITE_NODE_DEFAULT_VERSION'
          value: '~22'
        }
        {
          name: 'DATABASE_URL'
          value: 'sqlserver://${sqlServer.properties.fullyQualifiedDomainName}:1433;database=${sqlDbName};user=${sqlAdminLogin};password=${sqlAdminPassword};encrypt=true'
        }
        {
          name: 'SCM_DO_BUILD_DURING_DEPLOYMENT'
          value: 'true'
        }
      ]
    }
  }
}

resource sqlServer 'Microsoft.Sql/servers@2023-08-01' = {
  name: sqlServerName
  location: location
  properties: {
    administratorLogin: sqlAdminLogin
    administratorLoginPassword: sqlAdminPassword
    minimalTlsVersion: '1.2'
    publicNetworkAccess: 'Enabled'
  }
}

resource sqlFirewallAzure 'Microsoft.Sql/servers/firewallRules@2023-08-01' = {
  parent: sqlServer
  name: 'AllowAzureServices'
  properties: {
    startIpAddress: '0.0.0.0'
    endIpAddress: '0.0.0.0'
  }
}

resource sqlDb 'Microsoft.Sql/servers/databases@2023-08-01' = {
  parent: sqlServer
  name: sqlDbName
  location: location
  sku: sqlSku == 'Free'
    ? {
        name: 'GP_S_Gen5'
        tier: 'GeneralPurpose'
        family: 'Gen5'
        capacity: 2
      }
    : sqlSku == 'Basic'
      ? {
          name: 'Basic'
          tier: 'Basic'
        }
      : {
          name: 'S0'
          tier: 'Standard'
        }
  properties: union(
    {
      collation: 'SQL_Latin1_General_CP1_CI_AS'
    },
    sqlSku == 'Free'
      ? {
          useFreeLimit: true
          freeLimitExhaustionBehavior: 'AutoPause'
          autoPauseDelay: 15
          minCapacity: json('0.5')
        }
      : {}
  )
}

output webAppName string = web.name
output webAppUrl string = 'https://${web.properties.defaultHostName}'
output sqlServerFqdn string = sqlServer.properties.fullyQualifiedDomainName
output sqlDatabaseName string = sqlDb.name
