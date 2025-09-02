sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/Fragment",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/ui/Device",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Text",
	"sap/viz/ui5/api/env/Format",
	"sap/m/Input",
	"sap/m/Label",
	"sap/m/MessageToast",
	"sap/m/TextArea"
], function (Controller, JSONModel, Fragment, ODataModel, Device, Button, Dialog, Text, Format, Input, Label, MessageToast, TextArea) {
	"use strict";
	return Controller.extend("SAT.controller.produccion.NotificarOF", {
		/**
		 * Called when a controller is instantiated and its View controls (if available) are already created.
		 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
		 * @memberOf qrampo_final.view.NotificarOF
		 */
		onInit: function (data) {
			this.onDataReceived("MainDetailChannel", "onNavigateEvent", sap.ui.getCore().getModel("operacion"));
		},

		onBeforeRendering: function () {
			sap.ui.getCore().getModel().setProperty("/repetirOF", false);


			var eventBus = sap.ui.getCore().getEventBus();
			eventBus.subscribe("MainDetailChannel", "onNavigateEvent", this.onDataReceived, this);

			//this.onDataReceived("MainDetailChannel", "onNavigateEvent", sap.ui.getCore().getModel("operacion"));

		},

		onDataReceived: function (channel, event, data) {

			if (sap.ui.getCore().getModel("operacion").getProperty("/operacionEnCurso") &&
				sap.ui.getCore().getModel("operacion").getProperty("/operacionEnCursoReal")) {

				if (parseFloat(sap.ui.getCore().getModel("operacion").getProperty("/operacionEnCurso")) >
					parseFloat(sap.ui.getCore().getModel("operacion").getProperty("/operacionEnCursoReal"))) {

					this.initPage(data);

				}
			} else {
				this.initPage(data);
			}
		},

		initPage: function (data) {

			this.getView().byId("of").setText(data.oData.NumOrden);
			this.getView().byId("qr").setText(data.oData.Qr);

			if (data.oData.OrdenInfo.Claseorden === "ZP62" || data.oData.OrdenInfo.Claseorden === "ZP42" ) {
				this.getView().byId("checkBoxRetrabajo").setSelected(true);
			}

			this.getView().setModel(sap.ui.getCore().getModel("operacion"), "operacion");

			var oData = {
				OperacionesSet: []
			};

			var entrar = true;

			for (var r = 0; r < sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results.length; r++) {

				entrar = true;

				if (sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[r].ClaveControl === "ZP01" ||
					sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[r].ClaveControl === "ZQ01" ||
					sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[r].ClaveControl === "ZQ02") {

					for (var t = 0; t < sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[r].StatusOperacion.results.length; t++) {

						if (sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[r].StatusOperacion.results[t].CodStatusC === "I0013") {
							entrar = false;
						}
					}
					if (entrar) { oData.OperacionesSet.push(sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[r]); }
				}
			}

			sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results = oData.OperacionesSet;

			this.getView().byId("Select").setModel(sap.ui.getCore().getModel("operacion"), "operacion");

			//Cambios 29/10/2020
			this.getView().byId("inputTiempo").setValue("");

			//27.09.2023. 23APP045: Reemplazamos esta línea, hacemos por defecto = 1
			//this.getView().byId("inputCantidad").setValue("");
			this.getView().byId("inputCantidad").setValue("1");

			this.calcularOperacionActual(sap.ui.getCore().getModel("operacion"));

		},

		calcularOperacionActual: function (oModel) {

			var numeroOperaciones = sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results.length;

			sap.ui.getCore().getModel("operacion").setProperty("/haPasadoPorCaracteristicas", false);

			sap.ui.getCore().getModel("operacion").setProperty("/puntosInspeccion", undefined);

			for (var contadorOperaciones = 0; contadorOperaciones < numeroOperaciones; contadorOperaciones++) {

				var numeroStatus = sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[contadorOperaciones].StatusOperacion.results.length;
				var contadorStatus = 0;
				var salir = "No";
				while (contadorStatus < numeroStatus && salir === "No") {

					if (sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[contadorOperaciones].StatusOperacion.results[contadorStatus].CodStatusC ===
						"I0009") {

						salir = "Si";


					} else {

						if (contadorStatus === (numeroStatus - 1)) {
							this.getView().byId("Select").setSelectedKey(sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[contadorOperaciones].NumOperacion);
							sap.ui.getCore().getModel("operacion").setProperty("/operacionEnCurso", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
								contadorOperaciones].NumOperacion);
							sap.ui.getCore().getModel("operacion").setProperty("/operacionEnCursoReal", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
								contadorOperaciones].NumOperacion);
							sap.ui.getCore().getModel("operacion").setProperty("/operacionEnCursoDescripcion", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
								contadorOperaciones].TxtOperacion);
							sap.ui.getCore().getModel("operacion").setProperty("/operacionEnCursoRealDescripcion", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
								contadorOperaciones].TxtOperacion);			

							if (sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
								contadorOperaciones + 1]) {
								sap.ui.getCore().getModel("operacion").setProperty("/textoSiguienteOperacion",
									sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
										contadorOperaciones + 1].TxtOperacion + " (" + sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
											contadorOperaciones + 1].NumOperacion + ")");

								//23APP045: 27.09.2023. Guardamos también el siguiente puesto de trabajo, para más adelante comparar 
								sap.ui.getCore().getModel("operacion").setProperty("/siguientePtoTrabajo",
									sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
										contadorOperaciones + 1].PuestoTrabajo);

								sap.ui.getCore().getModel("operacion").setProperty("/actualPtoTrabajo",
									sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
										contadorOperaciones].PuestoTrabajo);

								//23APP021: 20.03.2024. Guardamos también el Pedido y la posición para nueva ruta imagenes en 
								//SharePoint
								sap.ui.getCore().getModel("operacion").setProperty("/pedido",
									sap.ui.getCore().getModel("operacion").oData.OrdenInfo.Pedido);

								sap.ui.getCore().getModel("operacion").setProperty("/posicion",
									sap.ui.getCore().getModel("operacion").oData.OrdenInfo.Posicion);

							} else {
								sap.ui.getCore().getModel("operacion").setProperty("/textoSiguienteOperacion",
									"La orden ha sido completamente notificada");
							}
							sap.ui.getCore().getModel("operacion").setProperty("/unidadTiempo", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
								contadorOperaciones].UnidadTiempo);

						    //24ASD017. Mejora incluir el campo Shutdown
							var shutdown = 	sap.ui.getCore().getModel("operacion").oData.OrdenInfo.Zshutdown;

							if (shutdown == 'S') {
								sap.ui.getCore().getModel("operacion").setProperty("/ShutdownEnCurso", true);
								this.getView().byId("checkBoxShutdown").setSelected(true);
							} else {
								sap.ui.getCore().getModel("operacion").setProperty("/ShutdownEnCurso", false);
								this.getView().byId("checkBoxShutdown").setSelected(false);
							};	
							//24ASD017. Mejora incluir el campo Shutdown	

							//Cambios 29/10/2020 para poner en el input de tiempo el valor que viene del oData
							//Cambios 18/01/2021 para quitar los ceros a la derecha que puedan venir en los números decimales
							// Debría ser parseFloat(a.replace(",", ".")).toString().replace(".",",") MIENTRAS NO SUPERE MIL Uds de tiempo.
							this.getView().byId("inputTiempo").setValue(parseFloat(sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
								contadorOperaciones].TiempoOperacion.replace(",", ".")).toString()); // .replace(".",",")

							sap.ui.getCore().getModel("operacion").setProperty("/operacionEnCursoData", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
								contadorOperaciones]);
							sap.ui.getCore().getModel("operacion").setProperty("/unidadCantidad", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
								contadorOperaciones].UnidadOperacion);
							salir = "Si";

							var ClaveModelo = sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[contadorOperaciones].ClaveModelo;
							console.log("ClaveModelo: " + ClaveModelo);
							if (sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[contadorOperaciones].Caracteristica === "SI") {
								//&& this.isCaracteristica(ClaveModelo)) { //23APP054: Ya no va a depender de esta función sino de la info que recupera desde SAP

								var puntosInspeccion = sap.ui.getCore().getModel("operacion").oData.OrdenInfo.PuntosInspeccion.results.length;
								//Entro en puntos inspeccion para buscar mi operacion y cojo los datos de la que coincida y los guardo en puntosInspeccion.
								for (var j = 0; j < puntosInspeccion; j++) {

									if (sap.ui.getCore().getModel("operacion").oData.OrdenInfo.PuntosInspeccion.results[j].NumOperacion === sap.ui.getCore().getModel("operacion").getProperty("/operacionEnCurso")) {

										sap.ui.getCore().getModel("operacion").setProperty("/puntosInspeccion", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.PuntosInspeccion.results[j]);

										var IdPrueba = sap.ui.getCore().getModel("operacion").oData.OrdenInfo.PuntosInspeccion.results[j].IdPrueba;

										//hago visible el botón abrir características
										//23APP054: Para que Claves de modelo - IdPrueba será visible, dependera del rango
										//CLAVE_PRUEBA_CARACT de la Tx ZCA00 en SAP 
										var relClavPrueba = sap.ui.getCore().getModel("operacion").oData.AbrirCaractSet.results;
										var numClavPrueba = sap.ui.getCore().getModel("operacion").oData.AbrirCaractSet.results.length;
										var carIsVisible = false;

										for (var i = 0; i < numClavPrueba; i++) {
											if (relClavPrueba[i].ClaveModelo === ClaveModelo
												&& relClavPrueba[i].IdPrueba === IdPrueba) {
												carIsVisible = true;
												break;
											}

										}

										// if (ClaveModelo == "IDV852" && IdPrueba == "514.01") {
										// 	this.getView().byId("buttonCarcacteristicas").setVisible(true);
										// } else if (ClaveModelo != "IDV852") {
										// 	this.getView().byId("buttonCarcacteristicas").setVisible(true);
										// } else {
										// 	this.getView().byId("buttonCarcacteristicas").setVisible(false);
										// }

										if (carIsVisible === true) {
											this.getView().byId("buttonCarcacteristicas").setVisible(true);
										} else {
											this.getView().byId("buttonCarcacteristicas").setVisible(false);
										}
										//23APP054. 
									}
								}

							} else {
								this.getView().byId("buttonCarcacteristicas").setVisible(false);
							}

							contadorOperaciones = numeroOperaciones;
						}
						contadorStatus++;
					}
				}
			}

			this.getView().byId("Select").setSelectedKey(sap.ui.getCore().getModel("operacion").getProperty("/operacionEnCurso"));

			// Comentado el 11/01/2022 por nuevo requerimiento eliminar el concepto de Eje Libre
			// if (sap.ui.getCore().getModel("operacion").getProperty("/operacionEnCursoDescripcion").toLowerCase() === "montaje") {
			// 	this.getView().byId("checkboxEjeLib").setVisible(true);
			// } else {
			// 	this.getView().byId("checkboxEjeLib").setVisible(false);
			// }

		},

		timeout: function (ms, promise) {
			return new Promise(function (resolve, reject) {
				setTimeout(function () {
					reject(new Error("timeout"))
				}, ms)
				promise.then(resolve, reject)
			})
		},

		//Hay que hacer una function que cumpla los siquientes requisitos:
		//   Que coja la key de la operacion seleccionada y guarde en el modelo los nuevos datos correctos
		//No importa que la operacion sea mayor o menor que la que toca, porque si se va a crear avisos puede hacerlo,
		//Si se va a características podrá modificar y guardar, pero depués no podrá notficar la of si no es la siquiente en la operacion o una anterior.
		//La clave de esta parte es ir adaptando las características
		//primero pasamos el cambio por la funcion cambioSelect que avisa al usuario de que va a perder las características.
		//cambioSelect sólo se ejecuta cuando el valor cambia.
		cambioSelect: function (oEvent) {

			var operacionSeleccionada = oEvent.getSource().mProperties.selectedKey;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			var info_perdida_caracteristicas = oResourceBundle.getText("info_perdida_caracteristicas");
			var label_aceptar = oResourceBundle.getText("label_aceptar");
			var label_cancelar = oResourceBundle.getText("label_cancelar");
			var label_change_operation = oResourceBundle.getText("label_change_operation");

			var that = this;

			var cambioSeleccionOperacion = this.cambioSeleccionOperacion;
			//esta validacion está afectando al botón de abrir características
			//if (parseFloat(sap.ui.getCore().getModel("operacion").oData.operacionEnCursoReal) >= parseFloat(operacionSeleccionada)){
			//and aqui
			if (this.getView().byId("buttonCarcacteristicas").getVisible() === true &&
				sap.ui.getCore().getModel("operacion").getProperty("/haPasadoPorCaracteristicas")) {
				var dialogCambio = new Dialog({
					title: label_change_operation,
					type: 'Message',
					content: new Text({
						text: info_perdida_caracteristicas
					}),
					endButton: new Button({
						text: label_aceptar,
						press: function () {
							dialogCambio.close();
							sap.ui.getCore().getModel("operacion").setProperty("/haPasadoPorCaracteristicas", false);
							cambioSeleccionOperacion(operacionSeleccionada, that);
						}
					}),
					beginButton: new Button({
						text: label_cancelar,
						press: function () {
							that.getView().byId("Select").setSelectedKey(sap.ui.getCore().getModel("operacion").oData.operacionEnCurso);
							dialogCambio.close();
						}
					}),
					afterClose: function () {
						dialogCambio.destroy();
					}
				});

				dialogCambio.open();

			} else {
				this.cambioSeleccionOperacion(operacionSeleccionada, that);
			}
		},

		//aqui hay que recorrerse el modelo que llega del odata para adpatar los datos que tenemos en el modelo.
		//Es como la funcion calcularOperacionActual pero sabiendo cual es, sólo hay que comparar la key seleccionada con OperacionesSet
		cambioSeleccionOperacion: function (operacionSeleccionada, that) {

			that.getView().byId("inputCantidad").setValue("");

			//Cambios 29/10/2020 para poner en el input de tiempo el valor que viene del oData
			that.getView().byId("inputTiempo").setValue("");

			var numeroOperaciones = sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results.length;

			sap.ui.getCore().getModel("operacion").setProperty("/puntosInspeccion", undefined);

			console.log('REVISAR: ', sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results);
			for (var contadorOperaciones = 0; contadorOperaciones < numeroOperaciones; contadorOperaciones++) {

				if (operacionSeleccionada === sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[contadorOperaciones].NumOperacion) {

					sap.ui.getCore().getModel("operacion").setProperty("/operacionEnCurso", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
						contadorOperaciones].NumOperacion);
					sap.ui.getCore().getModel("operacion").setProperty("/operacionEnCursoDescripcion", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
						contadorOperaciones].TxtOperacion);
					sap.ui.getCore().getModel("operacion").setProperty("/unidadTiempo", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
						contadorOperaciones].UnidadTiempo);

					//Cambios 29/10/2020 para poner en el input de tiempo el valor que viene del oData
					that.getView().byId("inputTiempo").setValue(parseFloat(sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
						contadorOperaciones].TiempoOperacion.replace(",", ".")).toString()); // .replace(".",",") 

					sap.ui.getCore().getModel("operacion").setProperty("/operacionEnCursoData", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
						contadorOperaciones]);
					sap.ui.getCore().getModel("operacion").setProperty("/unidadCantidad", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[
						contadorOperaciones].UnidadOperacion);

					var ClaveModelo = sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[contadorOperaciones].ClaveModelo;

					if (sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results[contadorOperaciones].Caracteristica === "SI") {
						//&& that.isCaracteristica(ClaveModelo)) { //23APP054: Ya no va a depender de esta función sino de la info que recupera desde SAP
					

						var puntosInspeccion = sap.ui.getCore().getModel("operacion").oData.OrdenInfo.PuntosInspeccion.results.length;
						//Entro en puntos inspeccion para buscar mi operacion y cojo los datos de la que coincida y los guardo en puntosInspeccion.
						for (var j = 0; j < puntosInspeccion; j++) {

							if (sap.ui.getCore().getModel("operacion").oData.OrdenInfo.PuntosInspeccion.results[j].NumOperacion === sap.ui.getCore().getModel("operacion").getProperty("/operacionEnCurso")) {

								sap.ui.getCore().getModel("operacion").setProperty("/puntosInspeccion", sap.ui.getCore().getModel("operacion").oData.OrdenInfo.PuntosInspeccion.results[j]);

								var IdPrueba = sap.ui.getCore().getModel("operacion").oData.OrdenInfo.PuntosInspeccion.results[j].IdPrueba;

								//hago visible el botón abrir características
								//23APP054: Para que Claves de modelo - IdPrueba será visible, dependera del rango
								//CLAVE_PRUEBA_CARACT de la Tx ZCA00 en SAP 
								var relClavPrueba = sap.ui.getCore().getModel("operacion").oData.AbrirCaractSet.results;
								var numClavPrueba = sap.ui.getCore().getModel("operacion").oData.AbrirCaractSet.results.length;
								var carIsVisible = false;

								for (var i = 0; i < numClavPrueba; i++) {
									if (relClavPrueba[i].ClaveModelo === ClaveModelo
										&& relClavPrueba[i].IdPrueba === IdPrueba) {
										carIsVisible = true;
										break;
									}

								}

								// if (ClaveModelo == "IDV852" && IdPrueba == "514.01") {
								// 	this.getView().byId("buttonCarcacteristicas").setVisible(true);
								// } else if (ClaveModelo != "IDV852") {
								// 	this.getView().byId("buttonCarcacteristicas").setVisible(true);
								// } else {
								// 	this.getView().byId("buttonCarcacteristicas").setVisible(false);
								// }

								if (carIsVisible === true) {
									this.getView().byId("buttonCarcacteristicas").setVisible(true);
								} else {
									this.getView().byId("buttonCarcacteristicas").setVisible(false);
								}
								//23APP054. 								
							}
						}
					} else {
						that.getView().byId("buttonCarcacteristicas").setVisible(false);
					}

				}
			}

			// Comentado el 11/01/2022 por nuevo requerimiento eliminar el concepto de Eje Libre
			// if (sap.ui.getCore().getModel("operacion").getProperty("/operacionEnCursoDescripcion").toLowerCase() === "montaje") {
			// 	that.getView().byId("checkboxEjeLib").setVisible(true);
			// } else {
			// 	that.getView().byId("checkboxEjeLib").setVisible(false);
			// }
		},

		//funcion que comprueba si es una de las operaciones que se pueden abrir cuando es de característica y cuales no
		isCaracteristica: function (ClaveModelo) {

			switch (ClaveModelo) {
				case "IDV004":
					return true;
					break;
				case "IDV835":
					return true;
					break;
				case "IDV836":
					return true;
					break;
				case "IDV837":
					return true;
					break;
				case "IDV838":
					return true;
					break;
				case "IDV839":
					return true;
					break;
				case "IDV840":
					return true;
					break;
				case "IDV841":
					return true;
					break;
				case "IDV842":
					return true;
					break;
				case "IDV843":
					return true;
					break;
				case "IDV844":
					return true;
					break;
				case "IDV845":
					return true;
					break;
				case "IDV846":
					return true;
					break;
				case "IDV847":
					return true;
					break;
				case "IDV848":
					return true;
					break;
				case "IDV849":
					return true;
					break;
				case "IDV852":
					return true;
					break;
				default:
					return false;
					break;
			}
		},

		comprobarCaracteristicas: function () {
 
			//23APP054. 11.06.2024. Esta validación solo se debe hacer para las Pruebas
			//que NO se encuentren en el rango PRUEBA_CAL_NO_OBLIG de la Tx ZCA00 en SAP.
			//Para llamar la info de este rango llamamos el oData
		
			var that = this;
			console.log('[comprobarCaracteristicas] Inicio del método');
		
			var pushData = {
				"CatInspCodigosCldefecto": "",
				"CatInspCodigosOperacion": "",
				"OperInfCalidMandatory": "X",
				"CatDefectos": [{}],
				"CatOperaciones": [{}],
				"OperInfCalidadOblSet": [{}]
			};
		
			console.log('[comprobarCaracteristicas] Datos enviados al POST matchcodes rangos:', pushData);
		
			var header_xcsrf_token;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			console.log('[comprobarCaracteristicas] busyIndicatorVisible activado');
		
			var url = sap.ui.getCore().getModel().oData.Ip;
			console.log('[comprobarCaracteristicas] URL de conexión:', url);
		
			this.timeout(5000, fetch(url)).then(function (response) {
		
				console.log('[comprobarCaracteristicas] Conexión con server SAP establecida:', response);
		
				OData.request({
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR001_UTILITIES_SRV/",
					method: "GET",
					user: sap.ui.getCore().getModel().oData.SapUser,
					password: sap.ui.getCore().getModel().oData.SapPassword,
					headers: {
						"X-Requested-With": "XMLHttpRequest",
						"Content-Type": "application/xml; appication/json",
						"DataServiceVersion": "2.0",
						"X-CSRF-Token": "Fetch"
					}
				},
				function (data, response) {
					header_xcsrf_token = response.headers['x-csrf-token'];
					console.log('[comprobarCaracteristicas] Token CSRF obtenido:', header_xcsrf_token);
		
					var oHeaders = {
						"x-csrf-token": header_xcsrf_token,
						'Accept': 'application/json'
					};
					console.log('[comprobarCaracteristicas] Headers para POST:', oHeaders);
		
					var request = {
						headers: {
							"X-Requested-With": "XMLHttpRequest",
							"Accept": "application/json",
							"Content-Type": "application/json",
							"DataServiceVersion": "2.0"
						},
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR001_UTILITIES_SRV/RequestSet",
						method: "POST",
						data: pushData
					};
		
					console.log('[comprobarCaracteristicas] Enviando POST para recuperar catálogos...');
		
					OData.request(request,
						function (data, oEvent) { //Success Callback
							console.log('[comprobarCaracteristicas] Datos recibidos:', data);
		
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							console.log('[comprobarCaracteristicas] busyIndicatorVisible desactivado');
		
							var oModel = new JSONModel(data);
							sap.ui.getCore().setModel(oModel, "pruebasCalObligatorias");
							that.getView().setModel(oModel, "pruebasCalObligatorias");
							console.log('[comprobarCaracteristicas] Modelos "pruebasCalObligatorias" actualizados');
		
							var chekeo = that.getView().byId("buttonCarcacteristicas").getVisible();
							console.log('[comprobarCaracteristicas] ¿Button visible?', chekeo);
		
							var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
							var error_faltan_caracteristicas = oResourceBundle.getText("error_faltan_caracteristicas");
							var label_close = oResourceBundle.getText("label_close");
		
							var ckekeoCaracteristicas = true; // Inicialmente asumimos que todo está bien
							var pruebaNoObligatoria = false;
							console.log('COMPROBADOR: ', that.getView().byId("inputCantidad").getValue());
							var puntosInspeccion = sap.ui.getCore().getModel("operacion").getProperty("/puntosInspeccion");
							
							console.log('[comprobarCaracteristicas] Puntos de inspección:', puntosInspeccion);
		
							if ((chekeo && that.getView().byId("inputCantidad").getValue() !== "" &&
								that.getView().byId("inputCantidad").getValue() !== "0") || puntosInspeccion?.IdPrueba === "514" || puntosInspeccion?.IdPrueba === "514.01") {
		
								console.log('[comprobarCaracteristicas] Se detecta cantidad válida ingresada');
		
								var numeroCaracteristicas = puntosInspeccion.PuntosCar.results.length;
								var idPruebaActual = puntosInspeccion.IdPrueba;
								var pruebasNoObligatorias = sap.ui.getCore().getModel("pruebasCalObligatorias").oData.OperInfCalidadOblSet.results;
		
								console.log('[comprobarCaracteristicas] ID de la prueba actual:', idPruebaActual);
								console.log('[comprobarCaracteristicas] Cantidad de pruebas no obligatorias:', pruebasNoObligatorias.length);
								console.log('[comprobarCaracteristicas] Pruuebas no obligatorias:', pruebasNoObligatorias);
		
								for (var i = 0; i < numeroCaracteristicas; i++) {
									var punto = puntosInspeccion.PuntosCar.results[i];
									if(punto.IdPrueba){
										for (var j = 0; j < pruebasNoObligatorias.length; j++) {
											if (pruebasNoObligatorias[j].Clavemodobl === punto.IdPrueba) {
												console.log('[comprobarCaracteristicas] Prueba marcada como NO obligatoria');
												pruebaNoObligatoria = true;
											}
										}
										console.log('PUNTO: ', punto);
										if (punto.Codigo === "" && punto.Valor === "" && !pruebaNoObligatoria) {
											console.log('CÓDIGO:', punto.Codigo);
											console.log('VALOR: ', punto.Valor);
											console.log('PRUEBA NO obligatoria: ', pruebaNoObligatoria);
											console.log('ID prueba: ', punto.IdPrueba);
											ckekeoCaracteristicas = false;
											console.warn(`[comprobarCaracteristicas] Característica ${i} está vacía y es obligatoria`);
										}
									}
								}
		
								if (ckekeoCaracteristicas) {
									console.log('[comprobarCaracteristicas] Todas las características están completas. Llamando clicajeOk');
									that.clicajeOk();
								} else {
									console.warn('[comprobarCaracteristicas] Faltan características por completar. Mostrando diálogo de error');
									var dialog = new Dialog({
										title: 'Error',
										type: 'Message',
										content: new Text({ text: error_faltan_caracteristicas }),
										endButton: new Button({
											text: label_close,
											press: function () {
												dialog.close();
											}
										}),
										afterClose: function () {
											dialog.destroy();
										}
									});
									dialog.open();
								}
		
							} else {
								console.log('[comprobarCaracteristicas] Botón no visible o cantidad vacía/cero. Llamando clicajeOk directo');
								that.clicajeOk();
							}
						},
						function (err) {
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							console.error('[comprobarCaracteristicas] Error al recuperar catálogos:', err);
							alert("Error en la conexión");
						}
					);
		
				},
				function (err) {
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
					console.error('[comprobarCaracteristicas] Error obteniendo token CSRF:', err);
					alert("Error en la conexión");
				});
		
			}).catch(err => {
				console.error('[comprobarCaracteristicas] ERROR en fetch inicial:', err);
				sap.m.MessageToast.show("ERROR de conexión con el servidor SAP, prueba cuando puedas acceder.");
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
		
		},


		clicajeOk: function () {

			var that = this;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			var pregunta_notificarOperacion = oResourceBundle.getText("pregunta_notificar_of_seguro");
			var si = oResourceBundle.getText("label_yes");
			var label_cancel_caracteristicas = oResourceBundle.getText("label_cancel_caracteristicas");
			var info_no_changes = oResourceBundle.getText("info_no_changes");
			// Comentado el 11/01/2022 por nuevo requerimiento eliminar el concepto de Eje Libre
			// var error_cantidad_eje_libre = oResourceBundle.getText("error_cantidad_eje_libre");
			var error_notificar_of_posterior = oResourceBundle.getText("error_notificar_of_posterior");
			var label_parcialmente = oResourceBundle.getText("label_parcialmente");
			var info_orden_completa = oResourceBundle.getText("info_orden_completa");
			var error_operaciones_previas_cantidad = oResourceBundle.getText("error_operaciones_previas_cantidad");
			var error_sistema_notificar = oResourceBundle.getText("error_sistema_notificar");
			var label_next_operation = oResourceBundle.getText("label_next_operation");
			var label_close = oResourceBundle.getText("label_close");
			var error_operacion_no_notificada = oResourceBundle.getText("error_operacion_no_notificada");
			var titulo_notificar_of = oResourceBundle.getText("titulo_notificar_of");
			var label_notificada_correcta = oResourceBundle.getText("label_notificada_correcta");
			var label_notificada_incorrecta = oResourceBundle.getText("label_notificada_incorrecta");

			// Comentado el 11//01/2022 por nuevo requerimiento
			// if (that.getView().byId("checkboxEjeLib").getSelected() === true && this.getView().byId("inputCantidad").getValue() !== "" && this
			// 	.getView()
			// 	.byId("inputCantidad").getValue() !== "0") {
			// 	sap.m.MessageToast.show(error_cantidad_eje_libre);
			// } else {

			// 	var textoEjelibre = "";

			if (parseFloat(sap.ui.getCore().getModel("operacion").oData.operacionEnCurso) > parseFloat(sap.ui.getCore().getModel("operacion").oData.operacionEnCursoReal)) {

				MessageToast.show(error_notificar_of_posterior);

			} else if (parseFloat(sap.ui.getCore().getModel("operacion").oData.operacionEnCurso) >
				parseFloat(this.getView().byId("Select").getSelectedKey()) && this.getView().byId("inputCantidad").getValue() !== "" && this
					.getView()
					.byId("inputCantidad").getValue() !== "0") {
				MessageToast.show(error_operaciones_previas_cantidad);
			} else {
				var usuario = sap.ui.getCore().getModel().oData.UserId;
				var siguienteOperacion = info_orden_completa;

				var posibleParcial = "";

				if (parseFloat(sap.ui.getCore().getModel("operacion").oData.operacionEnCurso) < parseFloat(sap.ui.getCore().getModel("operacion").oData.operacionEnCursoReal)) {
					siguienteOperacion = sap.ui.getCore().getModel("operacion").oData.operacionEnCursoRealDescripcion + " (" + sap.ui.getCore().getModel("operacion").oData.operacionEnCursoReal + ")";

				} else if (sap.ui.getCore().getModel("operacion").oData.operacionEnCurso === sap.ui.getCore().getModel("operacion").oData.operacionEnCursoReal) {
					siguienteOperacion = sap.ui.getCore().getModel("operacion").oData.textoSiguienteOperacion;

				}
				if (this.getView().byId("inputCantidad").getValue() === "") {

					posibleParcial = label_parcialmente;
					if (sap.ui.getCore().getModel("operacion").oData.operacionEnCurso === sap.ui.getCore().getModel("operacion").oData.operacionEnCursoReal) {
						siguienteOperacion = sap.ui.getCore().getModel("operacion").oData.operacionEnCursoRealDescripcion + " (" + sap.ui.getCore().getModel("operacion").oData.operacionEnCursoReal + ")";
					}
				}

				var Qr = sap.ui.getCore().getModel("operacion").oData.NumOrden.toString();

				var NumOperacion = that.getView().byId("Select").getSelectedKey();


				var NumLoteInsp = sap.ui.getCore().getModel("operacion").oData.OrdenInfo.NumLoteInsp.toString();

				if (NumLoteInsp === undefined) {
					NumLoteInsp = "";
				}

				var unidadCantidad = sap.ui.getCore().getModel("operacion").oData.operacionEnCursoData.UnidadOperacion.toString();

				var unidadTiempo = sap.ui.getCore().getModel("operacion").oData.operacionEnCursoData.UnidadTiempo.toString();

				// Comentado el 11/01/2022 por nuevo requerimiento eliminar el concepto de Eje Libre
				// if (that.getView().byId("checkboxEjeLib").getSelected() === true) {
				// 	textoEjelibre = "X";
				// }

				var valoracion = "";

				var numeroPuntoInspeccion = "";
				//Aqui hay que meter un for que pase por todas las características formando varios JSON.
				//Luego se meten todos los JSON en un array de JSON y se pasan como variable en pushData.
				if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion !== undefined) {


					var numeroCaracteristicas = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results.length;

					if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "OK" || sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "BNUM"
						|| sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "A" || sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "B"
						|| sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "C" || sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "D"
						|| sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "CL" || sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "CLH"
						|| sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "OP" || sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "OPH"
						|| sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "PL" || sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "PLH") {

						valoracion = "A";

					} else if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "NO") {

						valoracion = "R";

					}

					numeroPuntoInspeccion = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.NumPtoInsp;

					var oData = {
						"CaracteristicasLI": [{
							//23APP054: "NumOperacionLi": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.NumOperacionLi,
							"NumOperacionLi": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].NumOperacionLi,
							"NumPtoInsp": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.NumPtoInsp,
							"CaractLoteInsp": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].CaractLoteInsp,
							"ProcMuestreo": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].ProcMuestreo,
							"Valor": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Valor.toString(),
							"Codigo": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo,
							"GrupoCodigos": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].GrupoCodigos,
							"Valoracion": valoracion,
							"NotaInspeccion": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].NotaInspeccion,
							//Cambios 29/10/2020
							"InfoAdicional1": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].InfoAdicional1
						}]
					};



					for (var i = 1; i < numeroCaracteristicas; i++) {

						valoracion = "";
						//Cambios 29/10/2020
						if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "OK" || sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "BNUM"
							|| sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "A" || sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "B"
							|| sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "C" || sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "D"
							|| sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "CL" || sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "CLH"
							|| sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "OP" || sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "OPH"
							|| sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "PL" || sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "PLH") {

							valoracion = "A";

						} else if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "NO") {

							valoracion = "R";

						}

						var nuevaCaracterisitica = {
							//23APP054: "NumOperacionLi": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.NumOperacionLi,
							"NumOperacionLi": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].NumOperacionLi,
							"NumPtoInsp": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.NumPtoInsp,
							"CaractLoteInsp": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].CaractLoteInsp,
							"ProcMuestreo": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].ProcMuestreo,
							"Valor": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Valor.toString(),
							"Codigo": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo,
							"GrupoCodigos": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].GrupoCodigos,
							"Valoracion": valoracion,
							"NotaInspeccion": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].NotaInspeccion,
							//Cambios 29/10/2020
							"InfoAdicional1": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].InfoAdicional1
						};

						oData.CaracteristicasLI.push(nuevaCaracterisitica);

					}

				} else {
					var oData = {
						"CaracteristicasLI": []
					};
				}

				// Comentado el 11/01/2022 por nuevo requerimiento eliminar el concepto de Eje Libre
				// if (that.getView().byId("checkboxEjeLib").getSelected() === true) {
				// 	textoEjelibre = "X";
				// }

				// var dialog = new Dialog({
				// title: titulo_notificar_of,
				// type: 'Message',
				// content: new Text({
				// 	text: "¿"+ pregunta_notificarOperacion + " " + sap.ui.getCore().getModel("operacion").oData.operacionEnCursoDescripcion +
				// 		"?"
				// }),
				// endButton: new Button({
				// 	text: si,
				// press: function () {
				var pushData = {


					"Qr": Qr,
					"NumOperacion": NumOperacion,
					"NumLoteInsp": NumLoteInsp,
					"NumPtoInsp": numeroPuntoInspeccion,
					"Usuario": sap.ui.getCore().getModel().oData.UserId,
					"Cantidad": that.getView().byId("inputCantidad").getValue().toString(),
					"UnidadCantidad": unidadCantidad,
					"Tiempo": that.getView().byId("inputTiempo").getValue().toString(),
					// Cambios 18/01/2021. Introducir la unidad de tiempo.
					"UnidadTiempo": unidadTiempo,
					// Comentado el 11/01/2022 por nuevo requerimiento eliminar el concepto de Eje Libre
					// "EjeLibre": textoEjelibre,
					"Lognumber": ""
					//,
					//"CaracteristicasLI": []
				};

				pushData.CaracteristicasLI = oData.CaracteristicasLI;

				var header_xcsrf_token;
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
				var url = sap.ui.getCore().getModel().oData.Ip;

				that.timeout(5000, fetch(url)).then(function (response) {

					console.log('Conexión con server SAP establecida.');
					OData.request({
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR001_CONFIRM_SRV/",
						method: "GET",
						user: sap.ui.getCore().getModel().oData.SapUser,
						password: sap.ui.getCore().getModel().oData.SapPassword,
						headers: {
							"X-Requested-With": "XMLHttpRequest",
							"Content-Type": "application/xml; appication/json",
							"DataServiceVersion": "2.0",
							"X-CSRF-Token": "Fetch",
							"sap-client": sap.ui.getCore().getModel().oData.client
						}
					},
						function (data, response) {
							header_xcsrf_token = response.headers['x-csrf-token'];

							var oHeaders = {
								"x-csrf-token": header_xcsrf_token,
								'Accept': 'application/json'
							};

							var request = {
								headers: {
									"X-Requested-With": "XMLHttpRequest",
									"Accept": "application/json",
									"Content-Type": "application/json",
									"DataServiceVersion": "2.0",
									"sap-client": sap.ui.getCore().getModel().oData.client

								},
								requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR001_CONFIRM_SRV/RequestSet",
								method: "POST",

								data: pushData
							};
							OData.request(request,
								function (data, oEvent) {
									sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
									if (data.Lognumber === "") {

										// sap.m.MessageToast.show(label_notificada_correcta + " " +  posibleParcial);
										// var dialogNuevaOp = new Dialog({
										// 	title: label_next_operation + ': ',
										// 	type: 'Message',
										// content: new Text({
										// 	text: siguienteOperacion
										// }),
										// beginButton: new Button({
										// 	text: label_close,
										// press: function () {
										//23APP045: 27.09.2023. Llamamos pantalla inicial, pero primero damos valor al campo OF
										if (sap.ui.getCore().getModel("operacion").getProperty("/actualPtoTrabajo") ===
											sap.ui.getCore().getModel("operacion").getProperty("/siguientePtoTrabajo")) {
											//that.getView().byId("InputNoEdit").setValue( sap.ui.getCore().getModel("operacion").oData.NumOrden );											
											// var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
											// oRouter.navTo("Inicial",{ InputNoEdit : sap.ui.getCore().getModel("operacion").oData.NumOrden });
											sap.ui.getCore().getModel().setProperty("/repetirOF", true);

											that.getView().byId("buttonToInitial").fireEvent("press");
										} else {
											that.getView().byId("button4").fireEvent("press");
										}
										// dialogNuevaOp.close();
										// }
										// }),
										// afterClose: function () {
										// 	dialogNuevaOp.destroy();
										// }
										// });
										// dialogNuevaOp.open();

									} else {

										var requestErrores = {
											headers: {
												"X-Requested-With": "XMLHttpRequest",
												"Accept": "application/json",
												"Content-Type": "application/json",
												"DataServiceVersion": "2.0",
												"sap-language": sap.ui.getCore().getConfiguration().getLanguage(),
												"sap-client": sap.ui.getCore().getModel().oData.client
											},
											requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber eq '" +
												data.Lognumber + "'",
											method: "GET",
											user: sap.ui.getCore().getModel().oData.SapUser,
											password: sap.ui.getCore().getModel().oData.SapPassword
										};
										sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
										
										OData.request(requestErrores,
											function (dataError, oEvent) {
												sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

												var error = error_operacion_no_notificada + " " + dataError.results[0].Mensaje + " (" + dataError.results[0].LogNumber +
													")	";

												var dialogError = new Dialog({
													title: error_sistema_notificar + ' : ',
													type: 'Message',
													content: new Text({
														text: error
													}),
													beginButton: new Button({
														text: label_close,
														press: function () {
															dialogError.close();
														}
													}),
													afterClose: function () {
														dialogError.destroy();
													}
												});

												dialogError.open();
											},
											function (err) {

												sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
											});
									}
								},
								function (err) {

									sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
									alert(label_notificada_incorrecta);
								});

						})
				}).catch(err => {
					console.log('error');
					sap.m.MessageToast.show("ERROR de conexión con el servidor SAP, prueba cuando puedas acceder.");
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
				});

				// dialog.close();

				// }
				// }),
				// beginButton: new Button({
				// 	text: label_cancel_caracteristicas,
				// 	press: function () {
				// 		MessageToast.show(info_no_changes);
				// 		dialog.close();
				// 	}
				// }),
				// afterClose: function () {
				// 	dialog.destroy();
				// }
				// });

				// dialog.open();
			}
			// }
		},

		comprobarCantidad: function (oEvent) {

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			var pregunta_notificarOperacion = oResourceBundle.getText("pregunta_notificar_of_seguro");
			var error_cantidad_cero_vacio = oResourceBundle.getText("error_cantidad_cero_vacio");
			var label_close = oResourceBundle.getText("label_close");

			//23APP045: Hacemos por defecto, cuando clicamos este botón de NoOk, la cantidad = 0
			this.getView().byId("inputCantidad").setValue() === 0;

			if (parseFloat(this.getView().byId("inputCantidad").getValue()) === 0 || this.getView().byId("inputCantidad").getValue() === "") {

				this.getView().byId("buttonRealNoOk").fireEvent("press");
			} else {

				this.getView().byId("inputCantidad").setValue("");

				var dialogCantidad = new Dialog({
					title: error_cantidad_incorrecta,
					type: 'Message',
					content: new Text({
						text: error_cantidad_cero_vacio + "."
					}),
					beginButton: new Button({
						text: label_close,
						press: function () {

							dialogCantidad.close();
						}
					}),
					afterClose: function () {
						dialogCantidad.destroy();
					}
				});
				dialogCantidad.open();

			}

		},

		action: function (oEvent) {
			var that = this;

			if (oEvent !== undefined) {
				if (oEvent.mParameters.id.indexOf("buttonInicial") === -1 &&
					oEvent.mParameters.id.indexOf("buttonCamera") === -1 &&
					oEvent.mParameters.id.indexOf("buttonCarcacteristicas") === -1 &&
					oEvent.mParameters.id.indexOf("buttonToInitial") === -1) { //23APP045: Añadimos esta condición

					sap.ui.getCore().getModel("operacion").setProperty("/Cantidad", "");
					sap.ui.getCore().getModel("operacion").setProperty("/Tiempo", this.getView().byId("inputTiempo").getValue());

					// Comentado el 11/01/2022 por nuevo requerimiento eliminar el concepto de Eje Libre
					// var textoEjelibre  = "";

					// if (that.getView().byId("checkboxEjeLib").getSelected() === true) {
					// 	textoEjelibre = "X";
					// }

					// sap.ui.getCore().getModel("operacion").setProperty("/textoEjelibre", textoEjelibre ) ;					

					if (oEvent.mParameters.id.indexOf("buttonRealNoOk") !== -1) {

						var eventBus = sap.ui.getCore().getEventBus();
						eventBus.publish("toAvisosDetailChannel", "toAvisosNavigateEvent", sap.ui.getCore().getModel("operacion"));
					}
				} else if (oEvent.mParameters.id.indexOf("buttonCamera") !== -1) {

					var eventBus = sap.ui.getCore().getEventBus();
					eventBus.publish("aVerImagenes", "eventaVerImagenes", sap.ui.getCore().getModel("operacion"));
				} else if (oEvent.mParameters.id.indexOf("buttonCarcacteristicas") !== -1) {
					var eventBus = sap.ui.getCore().getEventBus();
					eventBus.publish("CharacteristicsChannel", "onCharacteristicsEvent", sap.ui.getCore().getModel("operacion"));

				} else if (oEvent.mParameters.id.indexOf("buttonToInitial") !== -1 &&
					sap.ui.getCore().getModel().getProperty("/repetirOF") === true) {
					var eventBus = sap.ui.getCore().getEventBus();
					eventBus.publish("RepetirOF", "RepetirOF", sap.ui.getCore().getModel("operacion"));
				}

			}
			var actionParameters = JSON.parse(oEvent.getSource().data("wiring").replace(/'/g, "\""));
			var eventType = oEvent.getId();
			var aTargets = actionParameters[eventType].targets || [];
			aTargets.forEach(function (oTarget) {
				var oControl = that.byId(oTarget.id);
				if (oControl) {
					var oParams = {};
					for (var prop in oTarget.parameters) {
						oParams[prop] = oEvent.getParameter(oTarget.parameters[prop]);
					}
					oControl[oTarget.action](oParams);
				}
			});
			var oNavigation = actionParameters[eventType].navigation;
			if (oNavigation) {
				var oParams = {};
				(oNavigation.keys || []).forEach(function (prop) {
					oParams[prop.name] = encodeURIComponent(JSON.stringify({
						value: oEvent.getSource().getBindingContext(oNavigation.model).getProperty(prop.name),
						type: prop.type
					}));
				});
				if (Object.getOwnPropertyNames(oParams).length !== 0) {
					this.getOwnerComponent().getRouter().navTo(oNavigation.routeName, oParams);
				} else {
					this.getOwnerComponent().getRouter().navTo(oNavigation.routeName);
				}
			}
		}
	});
});
