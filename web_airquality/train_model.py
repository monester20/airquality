import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.ensemble import ExtraTreesRegressor
from sklearn.metrics import r2_score, mean_squared_error, mean_absolute_error

features=['month','day','hour','PM10','SO2','NO2','CO','O3','TEMP','PRES','DEWP','RAIN','WSPM']
df=pd.read_csv('airqualiy_dataset.csv')
data=df[features+['PM2.5']].dropna(subset=['PM2.5'])
X=data[features]; y=data['PM2.5']
X_train,X_test,y_train,y_test=train_test_split(X,y,test_size=.2,random_state=42)
model=Pipeline([('imputer',SimpleImputer(strategy='median')),('model',ExtraTreesRegressor(n_estimators=160,random_state=42,n_jobs=-1,min_samples_leaf=2,max_features=.9))])
model.fit(X_train,y_train)
pred=model.predict(X_test)
print('R2:',r2_score(y_test,pred))
print('RMSE:',mean_squared_error(y_test,pred)**0.5)
print('MAE:',mean_absolute_error(y_test,pred))
print(pd.DataFrame({'feature':features,'importance':model.named_steps['model'].feature_importances_}).sort_values('importance',ascending=False))
