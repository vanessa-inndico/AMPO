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
	var picker;
	return Controller.extend("Expediciones.controller.EscanerInterior", {
		/**
		 * Called when a controller is instantiated and its View controls (if available) are already created.
		 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
		 * @memberOf Expediciones.view.EscanerInterior
		 */
		onInit: function () {

			this.byId("page").setModel(sap.ui.getCore().getModel());
			this.onDataReceived();

		},

		timeout: function (ms, promise) {
		  return new Promise(function(resolve, reject) {
			setTimeout(function() {
			  reject(new Error("timeout"))
			}, ms)
			promise.then(resolve, reject)
		  })
		},

		//Recuperas umpinterior y entrega de sap para después poder crear una caja.
		//de obtenerUmpInterior se llama directamente a crear o actualizar caja en funcion de sap.ui.getCore().getModel().oData.PropiedadesCaja.Ump === "" o  tiene valor
		obtenerUmpInterior: function (oEvent) {


			var oGlobalBusyDialog = new sap.m.BusyDialog();
			oGlobalBusyDialog.open();

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			var errorServer = oResourceBundle.getText("error_connection_server");
			var error_box_create_entrega = oResourceBundle.getText("error_box_create_entrega");
			var confirm = oResourceBundle.getText("images_confirm");
			var error_entrega_asignada = oResourceBundle.getText("error_entrega_asignada");

			var that = this;
			//var oModelGlobal = sap.ui.getCore().getModel();

			var codigoQR = this.getView().byId("input_codigoQR").getValue();

			// var codigoQr = sap.ui.getCore().getModel().oData.PropiedadesCaja.MatEmbalaje.substr(0, 8).concat(sap.ui.getCore().getModel().oData.PropiedadesCaja.MatEmbalaje.substr(
			// 	9, 4)).concat(sap.ui.getCore().getModel().oData.PropiedadesCaja.MatEmbalaje.substr(14, 3));

			sap.ui.getCore().getModel().setProperty("/CajaSeleccionada/CodigoQr", codigoQR);
			//sap.ui.getCore().setModel(oModelGlobal);

			var header_xcsrf_token;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			var url = sap.ui.getCore().getModel().oData.Ip;

            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})

			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');
			//inicio llamada odata
			OData.request({
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/",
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
							"x-csrf-token": header_xcsrf_token,
							"Content-Type": "application/json",
							"DataServiceVersion": "2.0",
							"sap-client": sap.ui.getCore().getModel().oData.client

						},
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD2GetUMpEntregSet?$filter=CodigoQr eq '" + codigoQR + "' &$format=json",
						method: "GET"
						//JSON.stringify(pushData)
					};
					OData.request(request,
						function (data, oEvent) {
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							// 1. guardar datos en elmodelo: 1.get modelo del core 2. añadir lo que necesites al modelo 3. core setmodel(modeloX)
							// condion

							//Comentario Jaime; Aqui hay que comprobar que el campo logNumber que nos devuelve el oData e distinto de 0.
							//importante hacer parseFloat con el campo para que no lo interprete como string.
							//var oModelGlobal = sap.ui.getCore().getModel();

							//Si no hay valor en Ump creamos caja y actualizamos si ya hay valor en Ump
							if ( sap.ui.getCore().getModel().oData.NuevaCaja === true ) {
								//sap.ui.getCore().getModel().oData.NuevaCaja = true;
								if (data.results[0].Entrega !== "") {

									if (sap.ui.getCore().getModel().oData.cajaAVisualizar !== undefined && data.results[0].Entrega !== sap.ui.getCore().getModel().oData.cajaAVisualizar.Entrega) {

										oGlobalBusyDialog.close();
										//sap.m.MessageToast.show("Error, la unidad introducida no tiene entrega asignada");
										var dialog = new Dialog({
											title: confirm,
											type: "Message",
											content: new Text({
												text: error_box_create_entrega
											}),

											beginButton: new Button({
												text: "Ok",
												enabled: true,
												press: function () {

													if( sap.ui.getCore().getModel().oData.scanning){

														that.byId("manualScanBox").setVisible(false);
														that.byId("buttonEscanear").setVisible(false);
														that.byId("button_manualScan").setVisible(true);
														that.scan();
													}else{
														sap.ui.getCore().getModel().setProperty("/scanning", false);
														that.byId("manualScanBox").setVisible(true);
														that.byId("buttonEscanear").setVisible(true);
														that.byId("button_manualScan").setVisible(false);

														if(picker){
															picker.cancel();
														}
													}
													dialog.close();
												}
											}),
											// endButton: new Button({
											// 	text: "No",
											// 	press: function () {

											// 		dialog.close();

											// 	}
											// }),

											afterClose: function () {
												dialog.destroy();
											}
										});
										dialog.open();
										that.getView().byId("input_codigoQR").setValue("");

									} else {


									sap.ui.getCore().getModel().setProperty("/pasarPorPeso", true);

										if (data.results[0].PesoValvula !== ""){
											sap.ui.getCore().getModel().setProperty("/actualizarPesoSinMostrar", data.results[0].PesoValvula );
											sap.ui.getCore().getModel().setProperty("/pesoUmpInteriorNueva" , data.results[0].PesoValvula );
											sap.ui.getCore().getModel().setProperty("/pasarPorPeso", false);
										}
										sap.ui.getCore().getModel().setProperty("/CajaSeleccionada/Entrega", data.results[0].Entrega);
										sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/UmpInterior", data.results[0].Ump);
										//sap.ui.getCore().setModel(oModelGlobal);

										if ( sap.ui.getCore().getModel().oData.nuevoEnNuevaCaja){
											that.actualizarCaja(data.results[0].Ump, oGlobalBusyDialog);
										} else if( sap.ui.getCore().getModel().oData.nuevoEnNuevaCaja === false){

											that.crearCaja(oGlobalBusyDialog);
										}
									}


								} else if (data.results[0].Entrega === "") {

									if (data.results[0].Lognumber !== ""){
										that.checkError(data.results[0].Lognumber, oGlobalBusyDialog);
									} else {
										oGlobalBusyDialog.close();
										//sap.m.MessageToast.show("Error, la unidad introducida no tiene entrega asignada");
										var dialog = new Dialog({
											title: "Confirm",
											type: "Message",
											content: new Text({
												text: error_entrega_asignada
											}),

											beginButton: new Button({
												text: "Ok",
												enabled: true,
												press: function () {

													if( sap.ui.getCore().getModel().oData.scanning){

														that.byId("manualScanBox").setVisible(false);
														that.byId("buttonEscanear").setVisible(false);
														that.byId("button_manualScan").setVisible(true);
														that.scan();
													}else{
														sap.ui.getCore().getModel().setProperty("/scanning", false);
														that.byId("manualScanBox").setVisible(true);
														that.byId("buttonEscanear").setVisible(true);
														that.byId("button_manualScan").setVisible(false);

														if(picker){
															picker.cancel();
														}
													}
													dialog.close();
												}
											}),
											// endButton: new Button({
											// 	text: "No",
											// 	press: function () {

											// 		dialog.close();

											// 	}
											// }),

											afterClose: function () {
												dialog.destroy();
											}
										});
										dialog.open();
										that.getView().byId("input_codigoQR").setValue("");
									}
								}

							} else {

								if (data.results[0].Entrega !== "" ) {


									if (sap.ui.getCore().getModel().oData.cajaAVisualizar !== undefined && data.results[0].Entrega !== sap.ui.getCore().getModel().oData.cajaAVisualizar.Entrega) {

										oGlobalBusyDialog.close();
										//sap.m.MessageToast.show("Error, la unidad introducida no tiene entrega asignada");
										var dialog = new Dialog({
											title: "Confirm",
											type: "Message",
											content: new Text({
												text: error_box_create_entrega
											}),

											beginButton: new Button({
												text: "Ok",
												enabled: true,
												press: function () {

													if( sap.ui.getCore().getModel().oData.scanning){

														that.byId("manualScanBox").setVisible(false);
														that.byId("buttonEscanear").setVisible(false);
														that.byId("button_manualScan").setVisible(true);
														that.scan();
													}else{
														sap.ui.getCore().getModel().setProperty("/scanning", false);
														that.byId("manualScanBox").setVisible(true);
														that.byId("buttonEscanear").setVisible(true);
														that.byId("button_manualScan").setVisible(false);

														if(picker){
															picker.cancel();
														}
													}
													dialog.close();
												}
											}),
											// endButton: new Button({
											// 	text: "No",
											// 	press: function () {

											// 		dialog.close();

											// 	}
											// }),

											afterClose: function () {
												dialog.destroy();
											}
										});
										dialog.open();
										that.getView().byId("input_codigoQR").setValue("");

									} else {



										sap.ui.getCore().getModel().setProperty("/pasarPorPeso", true);

										if (data.results[0].PesoValvula !== ""){

											sap.ui.getCore().getModel().setProperty("/actualizarPesoSinMostrar", data.results[0].PesoValvula );
											sap.ui.getCore().getModel().setProperty("/pesoUmpInteriorNueva" , data.results[0].PesoValvula );
											sap.ui.getCore().getModel().setProperty("/pasarPorPeso", false);
										}

										//sap.ui.getCore().getModel().oData.NuevaCaja = false;
										sap.ui.getCore().getModel().setProperty("/CajaSeleccionada/Entrega", data.results[0].Entrega);
										sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/UmpInterior", data.results[0].Ump);
										//sap.ui.getCore().setModel(oModelGlobal);
										that.actualizarCaja(data.results[0].Ump, oGlobalBusyDialog);
									}
								} else if (data.results[0].Entrega === "") {

									if (data.results[0].Lognumber !== ""){
										that.checkError(data.results[0].Lognumber, oGlobalBusyDialog);
									} else {
										oGlobalBusyDialog.close();

										var dialog = new Dialog({
											title: "Confirm",
											type: "Message",
											content: new Text({
												text: error_entrega_asignada
											}),

											beginButton: new Button({
												text: "Ok",
												enabled: true,
												press: function () {

													if( sap.ui.getCore().getModel().oData.scanning){

														that.byId("manualScanBox").setVisible(false);
														that.byId("buttonEscanear").setVisible(false);
														that.byId("button_manualScan").setVisible(true);
														that.scan();
													}else{
														sap.ui.getCore().getModel().setProperty("/scanning", false);
														that.byId("manualScanBox").setVisible(true);
														that.byId("buttonEscanear").setVisible(true);
														that.byId("button_manualScan").setVisible(false);

														if(picker){
															picker.cancel();
														}
													}
													dialog.close();
												}
											}),
											// endButton: new Button({
											// 	text: "No",
											// 	press: function () {

											// 		dialog.close();

											// 	}
											// }),

											afterClose: function () {
												dialog.destroy();
											}
										});
										dialog.open();
										//sap.m.MessageToast.show("Error, la unidad introducida no tiene entrega asignada");

									}
									that.getView().byId("input_codigoQR").setValue("");
								}
							}


						},
						function (err) {
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							oGlobalBusyDialog.close();
							alert("Error en la red");
						});
				},
				function (err) {
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
					alert("Error en la red");
				})}).catch( err => {
			    console.log('error', err);
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
				//fin llamada odata

		},

		crearCaja: function (oGlobalBusyDialog) {

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			var errorServer = oResourceBundle.getText("error_connection_server");

			var that = this;
			//var oModelGlobal = sap.ui.getCore().getModel();
			var matEmbalaje =  sap.ui.getCore().getModel().oData.PropiedadesCaja.MatEmbalaje;
			var umpInterior =  sap.ui.getCore().getModel().oData.PropiedadesCaja.UmpInterior;
			var entrega =  sap.ui.getCore().getModel().oData.CajaSeleccionada.Entrega;
			var userId =  sap.ui.getCore().getModel().oData.UserId;
			var header_xcsrf_token;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

			var url = sap.ui.getCore().getModel().oData.Ip;

            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})

			//this.comprobarConexion(url, 0, 1000).then( image => {
			    // console.log('Conexión con server SAP establecida.');

				var textoGenerica = "";

				if ( sap.ui.getCore().getModel().getProperty("/esCajaGenerica")) {
					textoGenerica = " and Longitud eq '" + sap.ui.getCore().getModel().getProperty("/PropiedadesCaja/valueLong") +
					"' and Ancho eq '" + sap.ui.getCore().getModel().getProperty("/PropiedadesCaja/valueWidth") +
					"' and Altura eq '" + sap.ui.getCore().getModel().getProperty("/PropiedadesCaja/valueTall") + "' ";
				}

					//inicio llamada odata
				// OData.request( {
				// 	requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD4BuildBoxSet",
				// 	method: "GET",
				// 	user: sap.ui.getCore().getModel().oData.SapUser,
				// 	password: sap.ui.getCore().getModel().oData.SapPassword,
				// 	headers: {
				// 		"X-Requested-With": "XMLHttpRequest",
				// 		"Content-Type": "application/xml; appication/json",
				// 		"DataServiceVersion": "2.0",
				// 		"X-CSRF-Token": "Fetch",
				// 		"sap-client": sap.ui.getCore().getModel().oData.client
				// 	}
				// },
				// function (data, response) {
				// 	header_xcsrf_token = response.headers['x-csrf-token'];

					var oHeaders = {
						//"x-csrf-token": header_xcsrf_token,
						'Accept': 'application/json'
					};

					var request = {
						user: sap.ui.getCore().getModel().oData.SapUser,
						password: sap.ui.getCore().getModel().oData.SapPassword,
						headers: {
							"X-Requested-With": "XMLHttpRequest",
							"Accept": "application/json",
							// "x-csrf-token": header_xcsrf_token,
							"Content-Type": "application/json",
							"DataServiceVersion": "2.0",
							"sap-client": sap.ui.getCore().getModel().oData.client
						},
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD4BuildBoxSet?$filter=Entrega eq '" + entrega + "' and MatEmbalaje eq '" +
							matEmbalaje +
							"' and UmpInterior eq '" + umpInterior + "' and Socio eq '" + userId + "'" + textoGenerica + "&$format=json",
						method: "GET"
						//JSON.stringify(pushData)
					};
					OData.request(request,
						function (data, oEvent) { //	NO ENTRA AQUI
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							//var oModelGlobal = sap.ui.getCore().getModel();

							if (data.results[0].Lognumber === "") {
								// creo que esto se podria hacer poniendo sap.ui.getCore().getModel().oData.PropiedadesCaja = data.results;
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Entrega", entrega);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Kit", data.results[0].Kit);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Destino", data.results[0].Destino);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Componentes", data.results[0].Componentes);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Dimension", data.results[0].Dimension);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/ItemPed", data.results[0].ItemPed);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Lognumber", data.results[0].Lognumber);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Pedido", data.results[0].Pedido);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Peso", data.results[0].Peso);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Transporte", data.results[0].Transporte);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Ubicacion", data.results[0].Ubicacion);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Ump", data.results[0].Ump);
								sap.ui.getCore().getModel().setProperty("/umpInteriorNueva",  data.results[0].Ump);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/UmpInterior", umpInterior);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Valvula", data.results[0].Valvula);
								//sap.ui.getCore().setModel(oModelGlobal);

								var longitudCodigo = sap.ui.getCore().getModel().oData.CajaSeleccionada.CodigoQr.length;
								if (longitudCodigo === 10) {
									oGlobalBusyDialog.close();
									that.byId("button_goSAT").fireEvent("press");

								// } else if (longitudCodigo === 15) {
								//	cambio 11/01/2023 porque se han migrado valvulas de expiro con lenght de id_Serie = 12
								} else {
									oGlobalBusyDialog.close();

									if(sap.ui.getCore().getModel().oData.pasarPorPeso){

										that.byId("botton_goValvulas").fireEvent("press");
									} else{

										//Aqui hay que meter el oData de actualizar el peso de la valvula.
										var peso = sap.ui.getCore().getModel().oData.actualizarPesoSinMostrar;

										var longitudDecimal = peso.toString().split(".")[1].length;

										if(longitudDecimal < 2){

											peso =  peso.toString().split(".")[0].concat(".").concat(  peso.toString().split(".")[1].concat("00")) ;
										}else if( longitudDecimal < 3){
											peso =  peso.toString().split(".")[0].concat(".").concat(peso.toString().split(".")[1].concat("0")  );
										}

										if ( peso !== "0.000"){

											var ump = umpInterior;
											var userId = sap.ui.getCore().getModel().oData.UserId;
											var pushData = {};
											var header_xcsrf_token;
											sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

											OData.request( {
													// cambiar el link por el que haga falta. la parte inicial del link que este en el diseño tecnico (word)
													requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD3UpdPesoUMpSet",
													// des aqui no cambiar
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
														}, // hasta aqui no cambiar

														// Link + filtros (se ilcuyen en el link))
														requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD3UpdPesoUMpSet?$format=json&$filter=Ump eq '" + ump + "' and Peso eq " + peso +
															//" and Usuario eq '" + userId + "
															" &$format=json",
														// method: GET or POST
														method: "GET",
														//  pushData es un vector que se incializa arriba y es donde ha que meter los campos de entrada en el caso de que se haga un POST

													};
													OData.request(request,
														function (data, oEvent) { //Success Callback
															sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

															// Los datos que te devuelve el oData estan en data.results[0].
															// por ejemplo: data.results[0].LogNumber o data.results[0].Mensaje
															// Y aqui se escribe la logica que se tiene que hacer cuando se reciban los datos
															// normalmente es gardar es dato en el modelo y cambiar de vista. O puede ser mostrar esta info por pantalla. O ...etc

															sap.ui.getCore().getModel().setProperty("/PesoActualizado/Peso", peso);
															sap.ui.getCore().getModel().setProperty("/PesoActualizado/Ump", ump);
															sap.ui.getCore().getModel().setProperty("/PesoActualizado/Usuario", userId);

															if (data.results[0].Lognumber !== "") {
																that.checkError(data.results[0].Lognumber);
															}

															//Si se ha publicado bien el peso seguimos
															that.byId("button_goNuevaValvula").fireEvent("press");
															//that.byId("button_goValvulasDePeso").fireEvent("press");
															//that.actualizarCaja();

														});
												 } );

										} else {

											var ump = umpInterior;
											var userId = sap.ui.getCore().getModel().oData.UserId;

											sap.ui.getCore().getModel().setProperty("/PesoActualizado/Peso", peso);
											sap.ui.getCore().getModel().setProperty("/PesoActualizado/Ump", ump);
											sap.ui.getCore().getModel().setProperty("/PesoActualizado/Usuario", userId);

											that.byId("botton_goValvulas").fireEvent("press");

										}

										//Fin odata de actualizar peso.

									}
								}

							} else {

								that.checkError(data.results[0].Lognumber, oGlobalBusyDialog);
								that.getView().byId("inputCaja").setValue("");
							}

						},
						function (err) {
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							oGlobalBusyDialog.close();
							alert("Error en la red");
				//		});
						});
				// function (err) {
				// 	sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
				// 	alert("Error en la red");
				// })
				}).catch( err => {
			    console.log('error', err);
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
				//fin llamada odata

		},

		checkError: function (codError, oGlobalBusyDialog) {
			//var oModelGlobal = sap.ui.getCore()
			//	.getModel();

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			var errorServer = oResourceBundle.getText("error_connection_server");
			var list_box_user = oResourceBundle.getText("list_box_user");
			var confirm = oResourceBundle.getText("images_confirm");

			var stringMostrar = "";
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			var url = sap.ui.getCore().getModel().oData.Ip;

            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})

			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');

			//inicio llamada odata
				OData.request({
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/",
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
							"sap-language" : sap.ui.getCore().getConfiguration().getLanguage(),
							"sap-client": sap.ui.getCore().getModel().oData.client
						},
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber eq'" + codError +
							"'",
						method: "GET",
					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							var codError = data.results[0].LogNumber;
							if (data.results[0] !== undefined) {
								stringMostrar = data.results[0].Mensaje;
							} else if (codError === "") {
								stringMostrar = list_box_user;
							}
							var dialog = new Dialog({
								title: confirm,
								type: "Message",
								content: new Text({
									text: stringMostrar
								}),

								endButton: new Button({
									text: "Ok",
									press: function () {
										oGlobalBusyDialog.close();
										dialog.close();

										if (sap.ui.getCore().getModel().getProperty("/scanning")){

											sap.ui.getCore().getModel().setProperty("/scanning", false);
										} else {
											sap.ui.getCore().getModel().setProperty("/scanning", true);
										}
										that.button_scanPress();
										//that.scan();
									}
								}),
								afterClose: function () {
									dialog.destroy();
								}
							});
							dialog.open();
						},
						function (err) {
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							oGlobalBusyDialog.close();
							//Error Callback:
						});
				},
				function (err) {
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
					//Error Callback:
				})}).catch( err => {
			    console.log('error', err);
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
			//FIN llamada odata
		},

		actualizarCaja: function (umpInterior, oGlobalBusyDialog) {

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			var errorServer = oResourceBundle.getText("error_connection_server");

			var that = this;
			//var oModelGlobal = sap.ui.getCore().getModel();
			var ump = sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump;
			//var umpInterior = that.getView().byId("input_codigoQR").getValue();
			var entrega = sap.ui.getCore().getModel().oData.cajaAVisualizar.Entrega;
			var userId = sap.ui.getCore().getModel().oData.UserId;
			var header_xcsrf_token;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			var url = sap.ui.getCore().getModel().oData.Ip;

            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})

			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');

			//inicio llamada odata
			OData.request({
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD4BuildBoxSet",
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
							"x-csrf-token": header_xcsrf_token,
							"Content-Type": "application/json",
							"DataServiceVersion": "2.0",
							"sap-client": sap.ui.getCore().getModel().oData.client
						},

						// /sap/opu/odata/sap/ZQR003_SRV/OD4BuildBoxSet?$filter=Entrega eq '80000238' and Ump eq '1000001658' and UmpInterior eq '1000000853' and Socio eq '1' &$format=json
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD4BuildBoxSet?$filter=Entrega eq '" + entrega + "' and Ump eq '" + ump +
							"' and UmpInterior eq '" + umpInterior + "' and Socio eq '" + userId + "' &$format=json",
						method: "GET"
						//JSON.stringify(pushData)
					};
					OData.request(request,
						function (data, oEvent) { //	NO ENTRA AQUI
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							//var oModelGlobal = sap.ui.getCore().getModel();

							if (sap.ui.getCore().getModel().oData.CajaSeleccionada.Lognumber.localeCompare("") === 0) {
								// creo que esto se podria hacer poniendo sap.ui.getCore().getModel().oData.PropiedadesCaja = data.results;
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Entrega", entrega);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Kit", data.results[0].Kit);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Destino", data.results[0].Destino);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Componentes", data.results[0].Componentes);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Dimension", data.results[0].Dimension);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/ItemPed", data.results[0].ItemPed);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Lognumber", data.results[0].Lognumber);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Pedido", data.results[0].Pedido);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Peso", data.results[0].Peso);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Transporte", data.results[0].Transporte);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Ubicacion", data.results[0].Ubicacion);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Ump", ump);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/UmpInterior", umpInterior);
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Valvula", data.results[0].Valvula);
								//sap.ui.getCore().setModel(oModelGlobal);

								var longitudCodigo = sap.ui.getCore().getModel().oData.CajaSeleccionada.CodigoQr.length
								if (longitudCodigo === 10) {
									oGlobalBusyDialog.close();
									that.byId("button_goSAT").fireEvent("press");
									// } else if (longitudCodigo === 15) {
									//	cambio 11/01/2023 porque se han migrado valvulas de expiro con lenght de id_Serie = 12
								} else {
									oGlobalBusyDialog.close();
									if(sap.ui.getCore().getModel().oData.pasarPorPeso){

										that.byId("botton_goValvulas").fireEvent("press");
									} else{


										//Aqui hay que meter el oData de actualizar el peso de la valvula.
										var peso = sap.ui.getCore().getModel().oData.actualizarPesoSinMostrar;

										var longitudDecimal = peso.toString().split(".")[1].length;

										if(longitudDecimal < 2){

											peso =  peso.toString().split(".")[0].concat(".").concat(  peso.toString().split(".")[1].concat("00")) ;
										}else if( longitudDecimal < 3){
											peso =  peso.toString().split(".")[0].concat(".").concat(peso.toString().split(".")[1].concat("0")  );
										}

										if ( peso !== "0.000"){

											var ump = umpInterior;
											var userId = sap.ui.getCore().getModel().oData.UserId;
											var pushData = {};
											var header_xcsrf_token;
											sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

											OData.request({
													// cambiar el link por el que haga falta. la parte inicial del link que este en el diseño tecnico (word)
													requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD3UpdPesoUMpSet",
													// des aqui no cambiar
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

														}, // hasta aqui no cambiar

														// Link + filtros (se incluyen en el link))
														requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD3UpdPesoUMpSet?$format=json&$filter=Ump eq '" + ump + "' and Peso eq " + peso +
															//" and Usuario eq '" + userId + "
															" &$format=json",
														// method: GET or POST
														method: "GET",
														//  pushData es un vector que se incializa arriba y es donde ha que meter los campos de entrada en el caso de que se haga un POST

													};
													OData.request(request,
														function (data, oEvent) { //Success Callback
															sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
															// Los datos que te devuelve el oData estan en data.results[0].
															// por ejemplo: data.results[0].LogNumber o data.results[0].Mensaje
															// Y aqui se escribe la logica que se tiene que hacer cuando se reciban los datos
															// normalmente es gardar es dato en el modelo y cambiar de vista. O puede ser mostrar esta info por pantalla. O ...etc

															sap.ui.getCore().getModel().setProperty("/PesoActualizado/Peso", peso);
															sap.ui.getCore().getModel().setProperty("/PesoActualizado/Ump", ump);
															sap.ui.getCore().getModel().setProperty("/PesoActualizado/Usuario", userId);

															if (data.results[0].Lognumber !== "") {
																that.checkError(data.results[0].Lognumber);
															}

															if( sap.ui.getCore().getModel().oData.PropiedadesCaja.Ump === undefined ){
																sap.ui.getCore().getModel().oData.PropiedadesCaja.Ump = sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump

															}
															//sap.ui.getCore().setModel(oModelGlobal);
															//Si se ha publicado bien el peso seguimos
															that.byId("button_goNuevaValvula").fireEvent("press");
															//that.byId("button_goValvulasDePeso").fireEvent("press");
															//that.actualizarCaja();

														});
												});

										} else {

											var ump = umpInterior;
											var userId = sap.ui.getCore().getModel().oData.UserId;

											sap.ui.getCore().getModel().setProperty("/PesoActualizado/Peso", peso);
											sap.ui.getCore().getModel().setProperty("/PesoActualizado/Ump", ump);
											sap.ui.getCore().getModel().setProperty("/PesoActualizado/Usuario", userId);

											that.byId("botton_goValvulas").fireEvent("press");

										}
										//Fin odata de actualizar peso.
									}
								}

							} else {

								that.checkError(data.results[0].Lognumber, oGlobalBusyDialog);
								that.getView().byId("input_codigoQR").setValue("");
							}

						},
						function (err) {
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							oGlobalBusyDialog.close();
							alert("Error en la red");
						});
				},
				function (err) {
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
					alert("Error en la red");
				})}).catch( err => {
			    console.log('error', err);
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
				//fin llamada odata

		},

		onBeforeRendering: function () {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// var eventBusCajaVieja = sap.ui.getCore()
			// 	.getEventBus();

			//eventBusCajaVieja.subscribe("anaidrUmp", "eventoAnadirUmp", this.nuevaUmp, this);

			eventBus.subscribe("pasoAUmpInterior", "eventoPasoAUmpInterior", this.onDataReceived, this);

		},

		onDataReceived: function () {

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			var insert_ump_material =   oResourceBundle.getText("insert_ump_material");
			var new_element_box =   oResourceBundle.getText("new_element_box");

			document.activeElement.blur();

			var oModel = sap.ui.getCore().getModel();

			if (oModel.oData.NuevaCaja === false) {

				this.getView().byId("labelNuevaCaja").setText(new_element_box + " " + oModel.oData.cajaAVisualizar.Ump + ":");

				if(sap.ui.getCore().getModel().oData.scanning !== true){
					sap.ui.getCore().getModel().setProperty("/scanning", true);
					this.scan();
				}

			} else {

				sap.m.MessageToast.show(insert_ump_material);

				if(sap.ui.getCore().getModel().oData.scanning !== true){
					sap.ui.getCore().getModel().setProperty("/scanning", true);
					this.scan();
				}
			}

		},

		// nuevaUmp: function () {

		// 	var oModel = sap.ui.getCore().getModel();

		// },

		comprobarVueltaEscaner: function (oEvent) {


			if (sap.ui.getCore().getModel().getProperty("/volverA") === "nuevaSAT") {

				this.getView().byId("button_goSAT").fireEvent("press");

			} else if (sap.ui.getCore().getModel().getProperty("/volverA") === "nuevaValvula") {

				this.getView().byId("button_goNuevaValvula").fireEvent("press");

			} else {
				this.getView().byId("buttonElegirCaja").fireEvent("press");
			}

		},

		//funcion escanear, meter aqui la licencia de Scandit.
		//una vez escaneado código meter el resultado en el input input_codigoQR
		scan: function (oEvent) {
			//var oModelGlobal = sap.ui.getCore().getModel();
			var that = this;
			document.activeElement.blur();
			Scandit.License.setAppKey(
				"AawQWKaBMh50EhR+kQjTqaAi8GllP2bKTTLcmYgBKtmrdhFi1lRXfSB41huROeAF6WzrrSR0BfJJcG5emlXZVTlrNRBLa2xEKyoOwyxmL6ucRIUhzkWqKWM+PI+oGGhDVyfXp4MSs08ZLocqeBL8izCsJ3maqQ1ZJ/PhwejK1KLj6qWhwezXQyUP/V4UvX5fHXeowEcG8y3gsYrmQyEgDw5t+8OwnAzb+cQnLTFj5NZZaEZrA0aG8rQjNcFHKpKWl/CPm8atCE6E5eKlOGqePLfpA4dUFxolDxXpuFIdbgyn/nOV/Fe7saClQYVXVO+AEupF9ncwK+KEIexB0M4l2BBJXuIDTXPNfgtfubJ/TTU4Tv0JLcygDeB93r4XxhCkBztYY5sPU9RvPrglg4npz4nNgg/zpfpS4oit9fOSVXBfwT9QUT3Q7D+8M94d4nG0Q4l+SPCg5q6ZHCdj/yPVOycI0k+YHL5dTisZI3jl2EgOJ9171y6nf8a7QBENAjDt/8uc88fqstEu/KMr3Zs3bGnrUk7vLV2+flY24byBPxmN8XY6fXwO6NGU7mCvExRSit9MqEUubQmme/lmWSVmAdNXr5KjULzHV7Uco2BUEsNc+d76yt38lhHrNMToi3SRBo0z3qwP0LvC81XkkHOVBtxeojKv+5gdSG9koR8GJ8mKFLHMa0HRZyMOWQefmgnwzAZqw/ZpdzBKBxBYwPpSlVPSUAY7iVIgO1flAiR3omMJS2Wmgm+zNO5iJJnVzvUMjMwoEE0ND+MMopPsdTZRrpnMPwt+dk2Y1208n9ooFqRuXc/tDwf7KQOZ"
			);
			var settings = new Scandit.ScanSettings();
			// settings.setSymbologyEnabled(Scandit.Barcode.Symbology.QR, true);
			settings.setSymbologyEnabled(Scandit.Barcode.Symbology.DATA_MATRIX, true);
			settings.setSymbologyEnabled(Scandit.Barcode.Symbology.CODE39, true);
			settings.setSymbologyEnabled(Scandit.Barcode.Symbology.CODE128, true);
			picker = new Scandit.BarcodePicker(settings);
			//estilo del laser
			picker.getOverlayView().setGuiStyle(Scandit.ScanOverlay.GuiStyle.LASER);
			//crear subview para que el scaner no sea full screen
			picker.setMargins(new Scandit.Margins(0, 70, 0, 50), new Scandit.Margins(0, 70, 0, 50), 0);
			if (window.screen.availHeight >= 650){
				picker.setMargins(new Scandit.Margins(0, 70, 0, 90), new Scandit.Margins(0, 70, 0, 50), 0);

			}
			picker.show(success, null, failure);
			function explode(){
				picker.switchTorchOn(true);

			}

			setTimeout(explode, 350);


			picker.startScanning();
			//this.encender();

			function success(session) {
				var resultadosEscaneo = session.newlyRecognizedCodes[0].data.trim();
				//alert("Scanned " + session.newlyRecognizedCodes[0].symbology + " code: " + session.newlyRecognizedCodes[0].data);
				that.byId("input_codigoQR").setValue(resultadosEscaneo);
				that.getView().byId("button_umpInterior").fireEvent("press");
				//that.navegarDesdeEscaner(resultadosEscaneo);
			}

			function failure(error) {
			}
		},
		//change view aspect
		button_scanPress: function (oEvent) {
			//var oModelGlobal = sap.ui.getCore().getModel();

			if(sap.ui.getCore().getModel().oData.scanning){
				sap.ui.getCore().getModel().setProperty("/scanning", false);
				this.byId("manualScanBox").setVisible(true);
				this.byId("buttonEscanear").setVisible(true);
				this.byId("button_manualScan").setVisible(false);
				if(picker){
					picker.cancel();
				}
			}else{
				sap.ui.getCore().getModel().setProperty("/scanning", true);
				this.byId("manualScanBox").setVisible(false);
				this.byId("buttonEscanear").setVisible(false);
				this.byId("button_manualScan").setVisible(true);
				this.scan();
			}
		},

		action: function (oEvent) {
			var that = this;
			// console.log('Iniciando función action');
			// console.log('Evento recibido:', oEvent);

			this.getView().byId("input_codigoQR").setValue("");

			if(picker){
				// console.log('Cancelando picker existente');
				this.byId("buttonEscanear").setVisible(false);
				this.byId("button_manualScan").setVisible(true);
				picker.cancel();
				picker = null;
			}
			if (oEvent !== undefined) {
				// console.log('Procesando evento definido');
				var eventBus = sap.ui.getCore().getEventBus();

				if (oEvent.mParameters.id.indexOf("button_goSAT") !== -1 ) {
					// console.log('Ejecutando acción button_goSAT');
					var eventBus = sap.ui.getCore()
						.getEventBus();
					eventBus.publish("pasoANuevaCajaSAT", "eventoPasoANuevaCajaSAT", sap.ui.getCore()
						.getModel());

				} else if (oEvent.mParameters.id.indexOf("botton_goValvulas") !== -1 ) {
					// console.log('Ejecutando acción botton_goValvulas');
					var eventBus = sap.ui.getCore()
						.getEventBus();
					sap.ui.getCore().getModel().setProperty("/umpInteriorNueva", sap.ui.getCore()
						.getModel().oData.PropiedadesCaja.UmpInterior);
					// console.log('UmpInteriorNueva establecido:', sap.ui.getCore().getModel().oData.PropiedadesCaja.UmpInterior);
					eventBus.publish("pasoANuevaCaja", "eventoPasoANuevaCaja", sap.ui.getCore()
						.getModel());

				} else if (oEvent.mParameters.id.indexOf("button_goNuevaValvula") !== -1 ) {
					// console.log('Ejecutando acción button_goNuevaValvula');
					var eventBus = sap.ui.getCore()
						.getEventBus();
					eventBus.publish("aValvula", "eventAValvula", sap.ui.getCore()
						.getModel());

				}

				if (oEvent.mParameters.id.indexOf("buttonElegirCaja") !== -1 ) {
					// console.log('Ejecutando acción buttonElegirCaja');
					var eventBus = sap.ui.getCore().getEventBus();
					eventBus.publish("MainDetailChannel", "onNavigateEvent", sap.ui.getCore().getModel());

				}
			}

			try {
				// console.log('Procesando parámetros de acción');
				var actionParameters = JSON.parse(oEvent.getSource().data("wiring").replace(/'/g, "\""));
				// console.log('Parámetros de acción:', actionParameters);

				var eventType = oEvent.getId();
				// console.log('Tipo de evento:', eventType);

				var aTargets = actionParameters[eventType].targets || [];
				// console.log('Targets a procesar:', aTargets);

				aTargets.forEach(function (oTarget) {
					// console.log('Procesando target:', oTarget);
					var oControl = that.byId(oTarget.id);
					if (oControl) {
						var oParams = {};
						for (var prop in oTarget.parameters) {
							oParams[prop] = oEvent.getParameter(oTarget.parameters[prop]);
						}
						// console.log('Ejecutando acción en control con parámetros:', oParams);
						oControl[oTarget.action](oParams);
					} else {
						console.error('Control no encontrado para ID:', oTarget.id);
					}
				});

				var oNavigation = actionParameters[eventType].navigation;
				if (oNavigation) {
					// console.log('Procesando navegación');
					var oParams = {};
					(oNavigation.keys || []).forEach(function (prop) {
						oParams[prop.name] = encodeURIComponent(JSON.stringify({
							value: oEvent.getSource().getBindingContext(oNavigation.model).getProperty(prop.name),
							type: prop.type
						}));
					});
					// console.log('Parámetros de navegación:', oParams);

					if (Object.getOwnPropertyNames(oParams).length !== 0) {
						// console.log('Navegando a ruta con parámetros:', oNavigation.routeName);
						this.getOwnerComponent().getRouter().navTo(oNavigation.routeName, oParams);
					} else {
						// console.log('Navegando a ruta sin parámetros:', oNavigation.routeName);
						this.getOwnerComponent().getRouter().navTo(oNavigation.routeName);
					}
				}
			} catch (error) {
				console.error('Error al procesar acción:', error);
			}
		}
	});
});
