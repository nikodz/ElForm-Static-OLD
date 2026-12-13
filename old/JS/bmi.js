function bmi()
{
	var sheight=parseFloat(document.getElementById('simaRle').value);
	var sweight=parseFloat(document.getElementById('wona').value);
	var bmi=sweight/Math.pow(sheight/100,2);
	var patient_bmi=document.getElementById('smi');
	patient_bmi.textContent=bmi.toFixed(2);
}
