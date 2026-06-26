# PM2.5 Air Lab

ເວັບ PM2.5 ທີ່ປັບໜ້າໃໝ່ ແຍກເປັນ 5 ໜ້າ:

1. `index.html` — ໜ້າຫຼັກ
2. `predict.html` — ໜ້າທຳນາຍ PM2.5
3. `relationships.html` — ໜ້າຄວາມສຳພັນຂໍ້ມູນ / correlation / scatter plot
4. `factors.html` — ໜ້າປັດໃຈສຳຄັນ / feature importance
5. `data.html` — ໜ້າອະທິບາຍ dataset

## ວິທີເປີດເວັບ HTML
ກົດເປີດ `index.html` ໄດ້ເລີຍ.

## ວິທີເປີດ Streamlit
```bash
pip install -r requirements.txt
streamlit run app.py
```

ໝາຍເຫດ: Feature importance ແລະ correlation ບອກຄວາມສຳພັນ/ນ້ຳໜັກທາງໂມເດວ ບໍ່ແມ່ນການຢືນຢັນສາເຫດ 100%.


ປັບເພີ່ມ: ໜ້າ factors.html ມີການອະທິບາຍ R², RMSE ແລະ MAE ເປັນພາສາເຂົ້າໃຈງ່າຍ.
