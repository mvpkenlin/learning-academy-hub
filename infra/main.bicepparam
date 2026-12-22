using './main.bicep'

param location = 'eastasia'
param appName = 'learning-academy-hub'
param appServiceSku = 'F1'
param sqlSku = 'Free'
param sqlAdminLogin = 'lahadmin'
// Pass sqlAdminPassword at deploy time:
// az deployment group create ... --parameters sqlAdminPassword=$env:SQL_ADMIN_PASSWORD
