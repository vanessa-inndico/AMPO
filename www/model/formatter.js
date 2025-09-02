sap.ui.define([], function () {
	"use strict";
	return {

		//Convierte de TP00H00M00S a 00:00:00
		horas: function (hora) {
			if (hora !== null) {
				var horaBuena = hora.substr(2, 2).concat(":").concat(hora.substr(5, 2).concat(":").concat(hora.substr(8, 2)));
			} else {
				var horabuena = null;
			}
			return horaBuena;

		},

		iconoAvisos: function(icono){

			if (icono !== ""){
				return "sap-icon://request";
			} else{
				return "sap-icon://write-new-document";
			}

		},

		//Convierte la fecha de nacimiento a la edad de la persona
		cajaCerrada: function (cerrada) {

			if (cerrada === "X") {
				return "High";
			} else if (cerrada === "") {
				return "Low";
			}
		},

		//Convierte las fechas en el formato que trae SAP /Date(47392843438)/ a 2019-01-09 
		fechas: function (fecha) {

			var sJsonDate = fecha;
			if (sJsonDate !== null) {
				var sNumber = sJsonDate.replace(/[^0-9]+/g, '');
				var iNumber = sNumber * 1; //trick seventeen
				var oDate = new Date(iNumber);

				var diaActual = oDate.getDate();
				var mesActual = oDate.getMonth() + 1;
				var añoActual = oDate.getFullYear().toString();
				if (diaActual.toString().length === 1) {
					diaActual = "0".concat(diaActual.toString());
				}
				if (mesActual.toString().length === 1) {
					mesActual = "0".concat(mesActual.toString());
				}
				var fechaFormat = añoActual.toString().concat("-").concat(mesActual).concat("-").concat(diaActual);
			} else {
				var fechaFormat = null;
			}
			return fechaFormat;
		}

	};
});