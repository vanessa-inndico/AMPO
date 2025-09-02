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
	"sap/m/TextArea",
	"model/formatter"
], function (Controller, JSONModel, Fragment, ODataModel, Device, Button, Dialog, Text, Format, Input, Label, MessageToast, TextArea, formatter) {
	"use strict";
	return Controller.extend("SAT.controller.produccion.avisos", {
		/**
		 * Called when a controller is instantiated and its View controls (if available) are already created.
		 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
		 * @memberOf qrampo_final.view.avisos
		 */

		formatter: formatter,

		onBeforeRendering: function () {
			this.byId("PaginaAvisos").setModel(sap.ui.getCore().getModel());
			var eventBus = sap.ui.getCore().getEventBus();

			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("toAvisosDetailChannel", "toAvisosNavigateEvent", this.onDataReceived, this);

			this.onDataReceived("toAvisosDetailChannel", "toAvisosNavigateEvent", sap.ui.getCore().getModel("operacion"));
			console.log()
		},

		timeout: function (ms, promise) {
		  return new Promise(function(resolve, reject) {
			setTimeout(function() {
			  reject(new Error("timeout"))
			}, ms)
			promise.then(resolve, reject)
		  })
		},

		onDataReceived: function (channel, event, data) {
			// do something with the data (bind to model)
			// sap.m.MessageToast.show("Notificar aviso de calidad de " + data.oData.NumOrden + " (" + data.oData.Qr + ")", {
			// 	duration: 100000, // default
			// });
			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var titulo_nuevo_aviso = oResourceBundle.getText("titulo_nuevo_aviso");

			//para reinicializar el aviso una vez llegamos a la pantalla
			this.getView().byId("textoPos").setIcon("sap-icon://write-new-document");
			this.getView().byId("PaginaAvisos").setTitle(titulo_nuevo_aviso);

			this.getView().byId("codigoOf").setText(data.oData.NumOrden);
			this.getView().byId("codigoQr").setText(data.oData.Qr);
			this.getView().byId("numeroYDescOperacion").setText(data.oData.operacionEnCursoDescripcion);
			// var oModel = new JSONModel(data);
			sap.ui.getCore().setModel(data, "operacion");

			//quitar el binding de los selects y del multinput, además poner el texto del cuadro "".
			this.getView().byId("MultiInspeccion").destroyItems();
			this.getView().byId("SelectConjuntos").setModel(null);

			sap.ui.getCore().getModel("operacion").setProperty("/nuevoAviso", "");

			this.empezar(data);

		},

		empezar: function (modeloOperacion) {

			var that = this;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var titulo_nuevo_aviso = oResourceBundle.getText("titulo_nuevo_aviso");	
			var info_recupoerando_avisos = oResourceBundle.getText("info_recupoerando_avisos");

			var pushData  = {
			"CatInspCodigosCldefecto" : "X",
			"CatInspCodigosOperacion" : "X",
			"CatDefectos":[{}],
			"CatOperaciones":[{}]
			};

			var header_xcsrf_token;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			var url = sap.ui.getCore().getModel().oData.Ip;

            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			console.log('Conexión con server SAP establecida. AVISOS 1');
			OData.request( {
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

						},
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR001_UTILITIES_SRV/RequestSet", ///RequestSet('100000000505')
						method: "POST",

						data: pushData //JSON.stringify(pushData)
					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							console.log('DATA REQUEST UTILITIES: ', data)
							//sap.m.MessageToast.show("Recuperando catalogo de piezas..");
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							var oModel = new JSONModel(data);

							sap.ui.getCore().setModel(oModel, "ayudas");
							that.getView().setModel(oModel, "ayudas");

							if(sap.ui.getCore().getModel("operacion").oData.operacionEnCursoData.PuestoTrabajo === "VA030101"){
								that.getView().byId("MultiInspeccion").getBinding("items").filter(new sap.ui.model.Filter({
									path: "GrpCodigos",
									operator: "EQ",
									value1: "ZQM-A",
								}));
							} else if(sap.ui.getCore().getModel("operacion").oData.operacionEnCursoData.PuestoTrabajo === "VA040101"){
								that.getView().byId("MultiInspeccion").getBinding("items").filter(new sap.ui.model.Filter({
									path: "GrpCodigos",
									operator: "EQ",
									value1: "ZQM-B",
								}));
							} else if(sap.ui.getCore().getModel("operacion").oData.operacionEnCursoData.PuestoTrabajo === "VA050101"){
								that.getView().byId("MultiInspeccion").getBinding("items").filter(new sap.ui.model.Filter({
									path: "GrpCodigos",
									operator: "EQ",
									value1: "ZQM-C",
								}));
							}

						},
						function (err) {
							//Error Callback:
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							alert("Error en la conexión");
						});

				},
				function (err) {
					//Error Callback:
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
					alert("Error en la conexión");
				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show("ERROR de conexión con el servidor SAP, prueba cuando puedas acceder.");
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});

			var Of = sap.ui.getCore().getModel("operacion").oData.NumOrden;
			var Operacion = sap.ui.getCore().getModel("operacion").oData.operacionEnCurso;

			var pushDataDos = {
				"Qr": Of,
				"Operacion": Operacion,
				"Avisos": [{
					"Operacion": "",
					"Notificacion": "",
					"Notificaciones": [{
						"TextosPos": [{

						}]
					}]
				}],
				"Componentes": [{

				}]
			};

			var header_xcsrf_token;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

            this.timeout(5000, fetch(url)).then(function(response) {
			
			console.log('Conexión con server SAP establecida. AVISOS 2');
			OData.request({
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR001_AVISOS_SRV/",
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

						},
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR001_AVISOS_SRV/RequestSet", ///RequestSet('100000000505')
						method: "POST",

						data: pushDataDos //JSON.stringify(pushData)
					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							sap.m.MessageToast.show(info_recupoerando_avisos);
							
							 var oData = {
					            Componentes : {
					               results : [{
					               				key: "vacio",
					               				text: ""
					               }]
					            }
					         };

					        oData.Componentes.results = oData.Componentes.results.concat(data.Componentes.results);

							var oModelAvisos = new JSONModel(oData);
							oModelAvisos.setProperty("/Avisos", data.Avisos);
							sap.ui.getCore().setModel(oModelAvisos, "piezas");
							that.getView().setModel(oModelAvisos, "piezas");
							that.getView().byId("table").setModel(oModelAvisos);
							that.getView().byId("SelectConjuntos").setModel(oModelAvisos);

							// Cambios 01/02/2021 Lo que quieren es que no venga ningún componente seleccionado pero que la lista empiece por arriba.
							// var oSelectBus = that.getView().byId("SelectConjuntos");
							// var newItem = new sap.ui.core.Item({
							// 	key: "vacio",
							// 	text: "",
							// 	DescMaterial:""

							// });
							// oSelectBus.addItem(newItem);	

							// 18/01/2021 no seleccionar ninguno por defecto sino que aparezca el listado en el orden que viene.
							that.getView().byId("SelectConjuntos").setSelectedKey("vacio");

							//aqui se propagan los datos con un bus de sap.ui.getCore()
							if (oModelAvisos.oData.Avisos.results[0] !== undefined) {
								if (oModelAvisos.oData.Avisos.results[0].Notificacion === "") {
									that.byId("PaginaAvisos").setTitle(titulo_nuevo_aviso);

								} else {
									that.byId("PaginaAvisos").setTitle(oModelAvisos.oData.Avisos.results[0].Notificacion);
								}
							}
						},
						function (err) {
							//Error Callback:
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							alert("mal leído");
						});

				},
				function (err) {
					//Error Callback:
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

					alert("mal leído");
				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show("ERROR de conexión con el servidor SAP, prueba cuando puedas acceder.");
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});


		},

		//FUNC 
		//showDialog sirve para mostrar el texto que venía guardado en el oData. Se muestra pero no se puede editar
		showDialog: function (oEvent) {

			var that = this;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var info_nota_aviso = oResourceBundle.getText("info_nota_aviso");	
			var label_close = oResourceBundle.getText("label_close");

			var x = parseInt(oEvent.getSource().getParent().sId.substr(-1));

			var dialog = new Dialog({
				title: info_nota_aviso,
				type: 'Message',
				content: new Text({
					text: sap.ui.getCore().getModel("piezas").oData.Avisos.results[0].Notificaciones.results[x].ItemDesc
				}),
				beginButton: new Button({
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
		},

		//FUNC insertDialog 
		//Sirve para que el usuario meta a mano un texto explicando verbalmente la no calidad que ha encontrado
		//Luego, si pulsa en OK, se guradará en S4 en el modelo en la ruta /Avisos/results/0/Notificaciones/results/" + x + "/TextosPos/results/0/Texto"
		insertDialog: function (oEvent) {

			var that = this;
			sap.ui.getCore().getModel("operacion").setProperty("/botonDialog", oEvent.getSource() );

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var label_nota_de_notificacion = oResourceBundle.getText("label_nota_de_notificacion");	
			var label_add_note = oResourceBundle.getText("label_add_note");
			var label_cancelar = oResourceBundle.getText("label_cancelar");
			var label_aceptar  = oResourceBundle.getText("label_aceptar");
			var error_txt_40   = oResourceBundle.getText("error_txt_40");

			if (sap.ui.getCore().getModel("operacion").getProperty("/nuevoAviso") === undefined) {

				var dialog = new Dialog({
					title: label_nota_de_notificacion,
					type: "Message",
					content: [
						new Label({
							text: label_add_note + ":",
							labelFor: "submitDialogTextarea"
						}),
						new TextArea("submitDialogTextarea", {
							width: "100%"
						})
					],
					endButton: new Button({
						text: label_aceptar,
						enabled: true,
						press: function () {
							var sText = sap.ui.getCore().byId("submitDialogTextarea").getValue();						

							//No mostrar mensaje vacío. . 18/01/2021
							if (sText.length > 0){							
								MessageToast.show( sText);							
							}

							if ( sText === ""){
								sap.ui.getCore().getModel("operacion").getProperty("/botonDialog").setIcon("sap-icon://request").setIcon("sap-icon://write-new-document");
							} else {
								sap.ui.getCore().getModel("operacion").getProperty("/botonDialog").setIcon("sap-icon://request");
							}

							sap.ui.getCore().getModel("operacion").setProperty("/nuevoAviso", sText);
							dialog.close();

							}											
						
					}),
					beginButton: new Button({
						text: label_cancelar,
						press: function () {
							dialog.close();
						}
					}),
					afterClose: function () {
						dialog.destroy();
					}
				});

				dialog.open();

			} else {

				var dialog = new Dialog({
					title: label_nota_de_notificacion,
					type: "Message",
					content: [
						new Label({
							text: label_nota_de_notificacion,
							labelFor: "submitDialogTextarea"
						}),
						new TextArea("submitDialogTextareaEditable", {
							// liveChange: function (oEvent) {
							// 	var sText = oEvent.getParameter("value");
							// 	var parent = oEvent.getSource().getParent();

							// 	parent.getBeginButton().setEnabled(sText.length > 0);
							// },
							width: "100%",
							value: sap.ui.getCore().getModel("operacion").getProperty("/nuevoAviso")
						})
					],
					endButton: new Button({
						text: label_aceptar,
						enabled: true,
						press: function () {
							var sText = sap.ui.getCore().byId("submitDialogTextareaEditable").getValue();
							
							//No mostrar mensaje vacío.
							if (sText.length > 0){
							
								MessageToast.show( sText);
							}

							//23APP045: No permitir grabar mensajes de una longitud mayor a 40 caracteres
							if (sText.length > 40){

								//Si tenemos mensaje de error, recortamos el mensaje a los primeros 40 caracteres :)
								alert(error_txt_40);	
								var sTextSubstring = sText.substring(0,40);
								sap.ui.getCore().byId("submitDialogTextarea").setValue(sTextSubstring);												
							
							}else{

								if ( sText === ""){
									sap.ui.getCore().getModel("operacion").getProperty("/botonDialog").setIcon("sap-icon://write-new-document");
								} else {
									sap.ui.getCore().getModel("operacion").getProperty("/botonDialog").setIcon("sap-icon://request");
								}

								sap.ui.getCore().getModel("operacion").setProperty("/nuevoAviso", sText);
								dialog.close();
							}

						}
					}),
					beginButton: new Button({
						text: label_cancelar,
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

		},

		guardarAvisoEnSap: function (oEvent) {

			var that = this;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var error_ni_causa_ni_conjunto = oResourceBundle.getText("error_ni_causa_ni_conjunto");	
			var error_aviso_sin_causa = oResourceBundle.getText("error_aviso_sin_causa");
			var error_aviso_sin_conjunto = oResourceBundle.getText("error_aviso_sin_conjunto")
			var titulo_notificar_aviso = oResourceBundle.getText("titulo_notificar_aviso");
			var pregunta_guardar_aviso = oResourceBundle.getText("pregunta_guardar_aviso");
			var label_grabar = oResourceBundle.getText("label_grabar");
			var error_maximo_avisos_alacanzado = oResourceBundle.getText("error_maximo_avisos_alacanzado");
			var error_aviso_no_notificado = oResourceBundle.getText("error_aviso_no_notificado");
			var label_close = oResourceBundle.getText("label_close");
			var error_sistema_notificar = oResourceBundle.getText("error_sistema_notificar");
			var aviso_creado_ok = oResourceBundle.getText("aviso_creado_ok");
			var titulo_aviso_notificado = oResourceBundle.getText("titulo_aviso_notificado");

			//Senetencias que comprueban que el usuario haya seleccionado algo en el multicombobox y en el select
			//si no selecciona nada le echo para atrás
			if (this.getView().byId("MultiInspeccion").getSelectedItems().length === 0 || this.getView().byId("SelectConjuntos").getSelectedItem() ===
				null || this.getView().byId("table").getItems().length === 10) {
				if (this.getView().byId("table").getItems().length === 10) {
					sap.m.MessageToast.show(error_maximo_avisos_alacanzado);
				} else if (this.getView().byId("MultiInspeccion").getSelectedItems().length === 0 && this.getView().byId("SelectConjuntos").getSelectedItem() ===
					null) {
					sap.m.MessageToast.show(error_ni_causa_ni_conjunto);
				} else if (this.getView().byId("MultiInspeccion").getSelectedItems().length === 0) {
					sap.m.MessageToast.show(error_aviso_sin_causa);
				} else if (this.getView().byId("SelectConjuntos").getSelectedItem() === null) {
					sap.m.MessageToast.show(error_aviso_sin_conjunto);
				}
			} else {

				var oModelAvisos = this.getView().byId("SelectConjuntos").getModel();

				var avisosActuales = 0;

				var textoIntroducido = sap.ui.getCore().getModel("operacion").oData.nuevoAviso;

				var NumLoteInsp = sap.ui.getCore().getModel("operacion").oData.OrdenInfo.NumLoteInsp.toString();
					
					if (NumLoteInsp === undefined) {
						NumLoteInsp = "";
					}

				var seleccionCausa = that.getView().byId("MultiInspeccion").getSelectedKeys()[0];
				var res = seleccionCausa.split("seP@raDor");

				var CodAveria = res[0];
				var GrupoCods = res[1];

				var seleccionConjunto = that.getView().byId("SelectConjuntos").getSelectedItem().mProperties.key;
				var DescConjunto = that.getView().byId("SelectConjuntos").getSelectedItem().mProperties.text;

				//Aquí voy a meter un for que me diga centro, material , numHojadeRuta, centro de trabajo
				var longitudOp = sap.ui.getCore().getModel("operacion").oData.OrdenInfo.OperacionesSet.results.length;
				

				if (oModelAvisos.oData.Avisos.results[0] !== undefined) {
					avisosActuales = ("000").concat(oModelAvisos.oData.Avisos.results[0].Notificaciones.results.length);
					
				} else {
					avisosActuales = "0001";
					
				}

				var valoracion = "";

				var numeroPuntoInspeccion = "";
				//Aqui hay que meter un for que pase por todas las características formando varios JSON.
				//Luego se meten todos los JSON en un array de JSON y se pasan como variable en pushData.
				if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion !== undefined){
				

				var numeroCaracteristicas = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results.length; 
				
				if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "SI"){

						valoracion = "A";

					} else if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo === "NO"){

						valoracion = "R";

					}

				numeroPuntoInspeccion = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.NumPtoInsp; 

				var oData = {
					"CaracteristicasLI": [{
				         "NumOperacionLi":sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.NumOperacionLi,
				         "NumPtoInsp": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.NumPtoInsp,
				         "CaractLoteInsp":sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].CaractLoteInsp,
				         "ProcMuestreo" : sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].ProcMuestreo,
				         "Valor": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Valor.toString(),
				         "Codigo":sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Codigo,
				         "GrupoCodigos":sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].GrupoCodigos,
				         "Valoracion":valoracion,
				         "NotaInspeccion": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].NotaInspeccion
				      }]
				};

				

				for (var i = 1 ; i < numeroCaracteristicas ; i ++){

					valoracion = "";

					if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "SI"){

						valoracion = "A";

					} else if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "NO"){

						valoracion = "R";

					}

					var nuevaCaracterisitica = {
				         "NumOperacionLi":sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.NumOperacionLi,
				         "NumPtoInsp": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.NumPtoInsp,
				         "CaractLoteInsp":sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].CaractLoteInsp,
				         "ProcMuestreo" : sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].ProcMuestreo,
				         "Valor": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Valor.toString(),
				         "Codigo":sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo,
				         "GrupoCodigos":sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].GrupoCodigos,
				         "Valoracion":valoracion,
				         "NotaInspeccion": sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].NotaInspeccion
				      }; 

					oData.CaracteristicasLI.push(nuevaCaracterisitica);

				}

				} else {
					var oData ={ "CaracteristicasLI": []
					};
				}

				var Cantidad = sap.ui.getCore().getModel("operacion").oData.Cantidad;
				if (Cantidad === undefined) {
					Cantidad = "";
				}

				// var Ejelibre = sap.ui.getCore().getModel("operacion").oData.textoEjeLibre;

				// if (Ejelibre === undefined){
				// 	Ejelibre = "";
				// }

				var JSONAviso = {
					"Qr": sap.ui.getCore().getModel("operacion").oData.NumOrden,
					"NumOperacion": sap.ui.getCore().getModel("operacion").oData.operacionEnCurso,
					"NumLoteInsp": NumLoteInsp, 
					"NumPtoInsp": numeroPuntoInspeccion, 
					"Usuario": sap.ui.getCore().getModel().oData.UserId, //sap.ui.getCore().getModel().oData.SapUser
					"Cantidad": Cantidad,
					"UnidadCantidad": sap.ui.getCore().getModel("operacion").oData.operacionEnCursoData.UnidadOperacion,
					"Tiempo": sap.ui.getCore().getModel("operacion").oData.Tiempo,
					"UnidadTiempo": sap.ui.getCore().getModel("operacion").oData.operacionEnCursoData.UnidadTiempo,
					// "EjeLibre": Ejelibre,
					"Centro": sap.ui.getCore().getModel("operacion").oData.operacionEnCursoData.Centro,
					"Material": sap.ui.getCore().getModel("operacion").oData.OrdenInfo.Material,
					"NumHojaRuta": sap.ui.getCore().getModel("operacion").oData.operacionEnCursoData.NodoHojaRuta, // sap.ui.getCore().getModel("operacion").oData.NumHojaRuta, //Es lo mismo que NodoHojadeRuta
					"Contador": sap.ui.getCore().getModel("operacion").oData.operacionEnCursoData.Contador, // sap.ui.getCore().getModel("operacion").oData.Contador,
					"PuestoTrabajo": sap.ui.getCore().getModel("operacion").oData.operacionEnCursoData.PuestoTrabajo, // sap.ui.getCore().getModel("operacion").oData.PuestoTrabajo,
					"NumPos": avisosActuales,
					"TxtCodigo": textoIntroducido,
					"GrpCodigos": GrupoCods,
					"Codigo": CodAveria,
					"Conjunto": seleccionConjunto,
					"Lognumber": ""
				};

				JSONAviso.CaracteristicasLI = oData.CaracteristicasLI;

				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
				var pushData = JSON.stringify(JSONAviso).substr(1).slice(0, -1);

				var header_xcsrf_token;
				var url = sap.ui.getCore().getModel().oData.Ip;

            	this.timeout(5000, fetch(url)).then(function(response) {
			  	
            	console.log('Conexión con server SAP establecida. AVISOS 3');

            	var dialogPreAviso = new Dialog({
												title: titulo_notificar_aviso,
												type: 'Message',
												content: new Text({
													text: pregunta_guardar_aviso + "?"
												}),
												endButton: new Button({
													text: label_grabar,
													press: function () {
														dialogPreAviso.close();
														OData.request({
															requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR001_NO_OK_SRV/",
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

																},
																requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR001_NO_OK_SRV/RequestSet", ///RequestSet('100000000505')
																method: "POST",

																data: JSONAviso //JSON.stringify(pushData)
															};
															OData.request(request,
																function (data, oEvent) { //Success Callback
																	sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
																	if (data.Lognumber === "") {
																		var dialogOk = new Dialog({
																			title: titulo_aviso_notificado + ': ',
																			type: 'Message',
																			content: new Text({
																				text: aviso_creado_ok
																			}),
																			beginButton: new Button({
																				text: label_close,
																				press: function () {
																					dialogOk.close();
																					that.getView().byId("botonescondidoAPrincipio").fireEvent("press");
																				}
																			}),
																			afterClose: function () {
																				dialogOk.destroy();
																			}
																		});

																		dialogOk.open();
																	} else {

																		///sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber eq '00000000000000249400'
																		//empieza odata errores
																		sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
																		var requestErrores = {
																			headers: {
																				"X-Requested-With": "XMLHttpRequest",
																				"Accept": "application/json",
																				"Content-Type": "application/json",
																				"DataServiceVersion": "2.0",
																				"sap-language" : sap.ui.getCore().getConfiguration().getLanguage()
																			},
																			requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber eq '" + data.Lognumber +
																				"'", ///RequestSet('100000000505')
																			method: "GET",
																			user: sap.ui.getCore().getModel().oData.SapUser,
																			password: sap.ui.getCore().getModel().oData.SapPassword //JSON.stringify(pushData)
																		};
																		//The post request, passing the callback function
																		OData.request(requestErrores,
																			function (dataError, oEvent) { //Success Callback
																				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
																			//sap.m.MessageToast.show("POST operation completed succesfully, going to view 2");
																				var error = error_aviso_no_notificado + dataError.results[0].Mensaje + " (" + dataError.results[0].LogNumber +
																					")	";

																				var dialogError = new Dialog({
																					title: error_sistema_notificar + ': ',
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
																				//Error Callback:
																				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
																			});

																		//acaba odata errores

																	}

																},
																function (err) {
																	//Error Callback:
																	sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
																	alert("Error en la conexión");
																});

														},
														function (err) {
															//Error Callback:
															sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
															alert("Error en la conexión");
														});
													}
												}),
												beginButton: new Button({
													text: 'Cancelar',
													press: function () {
															dialogPreAviso.close();
														}
												}),

												afterClose: function () {
													dialogPreAviso.destroy();
												}
				});

				dialogPreAviso.open();

				  }).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show("ERROR de conexión con el servidor SAP, prueba cuando puedas acceder.");
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});

			}
		},

		action: function (oEvent) {
			var that = this;

			if (oEvent.mParameters.id.indexOf("table") !== -1) {

				sap.ui.getCore().getModel("operacion").setProperty("/detalleAviso", this.getView().oModels.piezas.oData.Avisos.results[0].Notificacion);
				sap.ui.getCore().getModel("operacion").setProperty("/detalleNumero", oEvent.oSource.mAggregations.cells[0].mProperties.number);
				sap.ui.getCore().getModel("operacion").setProperty("/detalleCausa", oEvent.oSource.mAggregations.cells[1].mProperties.text);
				sap.ui.getCore().getModel("operacion").setProperty("/detalleConjunto", oEvent.oSource.mAggregations.cells[2].mProperties.text);
				sap.ui.getCore().getModel("operacion").setProperty("/detalleTexto", sap.ui.getCore().getModel("piezas").oData.Avisos.results[0].Notificaciones
					.results[parseFloat(oEvent.mParameters.id.substr(oEvent.mParameters.id.indexOf("table") + 6, 1))].ItemDesc);

				var eventBus = sap.ui.getCore().getEventBus();
				eventBus.publish("notificacionDetailChannel", "notificacionNavigateEvent", sap.ui.getCore().getModel("operacion"));
			}

			if (oEvent.mParameters.id.indexOf("bttncancel") !== -1) {

				var eventBus = sap.ui.getCore().getEventBus();
				eventBus.publish("MainDetailChannel", "onNavigateEvent", sap.ui.getCore().getModel("operacion"));
				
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
