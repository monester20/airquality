
import streamlit as st
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.ensemble import ExtraTreesRegressor
from sklearn.metrics import r2_score, mean_squared_error, mean_absolute_error

st.set_page_config(page_title="PM2.5 Air Lab", page_icon="🌫️", layout="wide")
st.markdown("""
<style>
.stApp{background:radial-gradient(circle at top left,#123c44 0,transparent 34%),radial-gradient(circle at top right,#36206b 0,transparent 36%),linear-gradient(135deg,#07111f,#10172a 60%,#07111f);color:white}
.block-container{padding-top:2rem;max-width:1220px}.hero{border:1px solid rgba(255,255,255,.16);border-radius:34px;padding:32px;background:rgba(255,255,255,.08);box-shadow:0 24px 70px rgba(0,0,0,.28)}
.metric-card{border:1px solid rgba(255,255,255,.14);border-radius:24px;padding:20px;background:rgba(255,255,255,.08)}
[data-testid="stMetricValue"]{font-size:2.4rem}.stButton>button{border-radius:16px;font-weight:800}
</style>
""", unsafe_allow_html=True)

@st.cache_data
def load_data():
    return pd.read_csv('cleaned_dataset.csv')

@st.cache_resource
def train_model(df):
    features=['month','day','hour','PM10','SO2','NO2','CO','O3','TEMP','PRES','DEWP','RAIN','WSPM']
    data=df[features+['PM2.5']].dropna(subset=['PM2.5']).copy()
    X=data[features]; y=data['PM2.5']
    X_train,X_test,y_train,y_test=train_test_split(X,y,test_size=.2,random_state=42)
    pipe=Pipeline([('imputer',SimpleImputer(strategy='median')),('model',ExtraTreesRegressor(n_estimators=160,random_state=42,n_jobs=-1,min_samples_leaf=2,max_features=.9))])
    pipe.fit(X_train,y_train)
    pred=pipe.predict(X_test)
    metrics={'R²':r2_score(y_test,pred),'RMSE':mean_squared_error(y_test,pred)**0.5,'MAE':mean_absolute_error(y_test,pred)}
    imps=pd.DataFrame({'feature':features,'importance':pipe.named_steps['model'].feature_importances_}).sort_values('importance',ascending=False)
    stats=data[features].agg(['min','max','median']).T
    corr=data[features+['PM2.5']].corr(numeric_only=True)['PM2.5'].drop('PM2.5').sort_values(key=lambda x: x.abs(), ascending=False)
    return pipe,metrics,imps,stats,features,data,corr

df=load_data(); model,metrics,imps,stats,features,data,corr=train_model(df)
st.markdown('<div class="hero"><p style="letter-spacing:.25em;color:#5ce1e6;font-weight:900">PM2.5 AIR LAB</p><h1 style="font-size:54px;margin:0">ເວັບທຳນາຍຝຸ່ນ PM2.5</h1><p style="color:#b9c7da;font-size:18px">ແຍກໜ້າທຳນາຍ, ຄວາມສຳພັນ, ປັດໃຈສຳຄັນ ແລະ dataset.</p></div>', unsafe_allow_html=True)

c1,c2,c3,c4=st.columns(4)
c1.metric('Rows', f'{len(data):,}')
c2.metric('R² ຄວາມແມ່ນຍຳ', f'{metrics["R²"]:.3f}')
c3.metric('RMSE ຜິດພາດລວມ', f'{metrics["RMSE"]:.2f}')
c4.metric('ປັດໃຈສຳຄັນສຸດ', imps.iloc[0]['feature'])

tab1,tab2,tab3,tab4=st.tabs(['🔮 ທຳນາຍ PM2.5','🔗 ຄວາມສຳພັນ','📌 ປັດໃຈສຳຄັນ','📊 Dataset'])
with tab1:
    st.subheader('ປ້ອນຄ່າສະພາບອາກາດ')
    cols=st.columns(3); vals={}
    for i,f in enumerate(features):
        with cols[i%3]:
            mn=float(np.nanpercentile(data[f],1)); mx=float(np.nanpercentile(data[f],99)); med=float(stats.loc[f,'median'])
            step=1.0 if f in ['month','day','hour'] else 0.1
            vals[f]=st.slider(f, mn, mx, med, step=step)
    row=pd.DataFrame([vals])
    pred=float(model.predict(row)[0])
    st.markdown(f"<h2>ຜົນທຳນາຍ PM2.5: <span style='color:#5ce1e6'>{pred:.2f}</span> µg/m³</h2>", unsafe_allow_html=True)
    if pred<=25: st.success('ລະດັບດີ')
    elif pred<=37: st.info('ລະດັບປານກາງ')
    elif pred<=75: st.warning('ເລີ່ມມີຜົນຕໍ່ສຸຂະພາບ')
    else: st.error('ສູງຫຼາຍ ຄວນຫຼີກເວັ້ນກິດຈະກຳນອກອາຄານ')
with tab2:
    st.subheader('Correlation ກັບ PM2.5')
    st.dataframe(corr.rename('correlation').reset_index().rename(columns={'index':'feature'}))
    feat=st.selectbox('ເລືອກຕົວແປສຳລັບ scatter plot', corr.index.tolist())
    st.scatter_chart(data[[feat,'PM2.5']].dropna().sample(min(1500,len(data)),random_state=1), x=feat, y='PM2.5')
    st.caption('Correlation ບອກຄວາມສຳພັນ ແຕ່ບໍ່ແມ່ນການຢືນຢັນສາເຫດ 100%.')
with tab3:
    st.subheader('Feature Importance')
    st.markdown('### ຄ່າປະເມີນໂມເດວ')
    m1,m2,m3=st.columns(3)
    m1.metric('R² ຄວາມແມ່ນຍຳ', f'{metrics["R²"]:.3f}', help='ຍິ່ງໃກ້ 1 ຍິ່ງດີ')
    m2.metric('RMSE ຜິດພາດລວມ', f'{metrics["RMSE"]:.2f}', help='ຍິ່ງນ້ອຍຍິ່ງດີ')
    m3.metric('MAE ຜິດພາດສະເລ່ຍ', f'{metrics["MAE"]:.2f}', help='ຄ່າຜິດພາດສະເລ່ຍ µg/m³')
    st.info('R² ບອກຄວາມແມ່ນຍຳ. RMSE ແລະ MAE ແມ່ນຄ່າຜິດພາດ: ຍິ່ງນ້ອຍຍິ່ງດີ.')
    st.subheader('ປັດໃຈສຳຄັນ')
    st.bar_chart(imps.set_index('feature'))
    st.dataframe(imps.assign(percent=lambda x:(x.importance*100).round(2)))
with tab4:
    st.subheader('Preview data')
    st.dataframe(df.head(200))
    st.write('Columns:', ', '.join(df.columns))
