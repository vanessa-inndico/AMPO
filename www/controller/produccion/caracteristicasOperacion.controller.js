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
	return Controller.extend("SAT.controller.produccion.caracteristicasOperacion", {
		
		onBeforeRendering: function () {
			this.getView._controller = this;
			var eventBus = sap.ui.getCore().getEventBus();

			eventBus.subscribe("CharacteristicsChannel", "onCharacteristicsEvent", this.onDataReceived, this);

			this.onDataReceived("CharacteristicsChannel", "onCharacteristicsEvent", sap.ui.getCore().getModel("operacion"));
		},

		onDataReceived: function (channel, event, data) {

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			

			// Cambios 31/01/2021 para el catálogo de características Fail Mode.
			// Lo guardamos en la vista pues es en el único sitio que se va a utilizar.
			var pushData = {
				"CatInspCodigosOperacion": "X",
				"CatOperaciones": [{}]
			};

			var header_xcsrf_token;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			var url = sap.ui.getCore().getModel().oData.Ip;
			var failModeCatalog;
			var oModelFailMode = new JSONModel();

			this.timeout(5000, fetch(url)).then(function (response) {

				console.log('Conexión con server SAP establecida.');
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
							requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR001_UTILITIES_SRV/RequestSet",
							method: "POST",

							data: pushData //JSON.stringify(pushData)
						};
						OData.request(request,

							function (data, oEvent) { //Success Callback
								const results = data.CatOperaciones.results;
								console.log('REVISADA ------------>', results);
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false)
 
								// Filtrar solo los que pertenecen a "FAILMODE" y descartar "OBSOLETO" u "OBSOLETE"
								const filteredData = results
								  .filter(item =>
								    item.GrpCodigos === 'FAILMODE' &&
								    item.TxtCodigo.toUpperCase() !== 'OBSOLETO' &&
								    item.TxtCodigo.toUpperCase() !== 'OBSOLETE'
								  )
								  .map(item => ({
								    Resultado: item.TxtCodigo,
								    Valoracion: 'A',
								    Codigo: item.Codigo,
								    GrupoCodigos: item.GrpCodigos
								  }));
								 
								// Estructura final del objeto
								failModeCatalog = { "FailModeCatalog": [
									{
										Resultado: "",
										Valoracion: 'A',
										Codigo: "",
										GrupoCodigos: ""
									}, ...filteredData
								]};

								oModelFailMode.setData(failModeCatalog);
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
						})
				}).catch(err => {
					console.log('error', err);
					sap.m.MessageToast.show("ERROR de conexión con el servidor SAP, prueba cuando puedas acceder.");
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
				});
			// var sPath = "localService/failModeCatalog.json";
				// oModelFailMode.attachRequestCompleted(function (data) {
				// this.getView().setModel(oModel, "failMode");
			// });

			var error_fuera_de_tolerancias = oResourceBundle.getText("error_fuera_de_tolerancias");				

			//sap.m.MessageToast.show("Llegado a la vista de Características");
			this.getView().byId("operacion").setText(sap.ui.getCore().getModel("operacion").getProperty("/operacionEnCursoDescripcion") 
				+ "("+ sap.ui.getCore().getModel("operacion").getProperty("/operacionEnCurso") + ")");
			this.getView().byId("procedure").setText(sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[0].Info3Car);

			var oList = this.getView().byId("listaCaracteristicas");

			var cambioCaracteristica = this.cambioCaracteristica;

			var cambioCaracteristicaFailMode = this.cambioCaracteristicaFailMode;

			var cambioCaracteristicaActuator = this.cambioCaracteristicaActuator;

			var numberOfItems = oList.getItems().length;	

			var valueState = "None";
			var ValueStateText = "";

			var value;

			var InfoAdicional1Text;

			var CarMaestra;

			for (var j = 2 ; j < numberOfItems ; j++){
				oList.removeItem(2);
			}

			var icon = "sap-icon://write-new-document";
			var insertDialog = this.insertDialog;

			// Obtener operación en curso
			// const modelOp = sap.ui.getCore().getModel("operacion");
			// const numOperacion = modelOp.getProperty("/operacionEnCurso");
			
			// const operaciones = modelOp.getProperty("/OrdenInfo/OperacionesSet/results") ?? [];
			// const { ClaveModelo = null } = operaciones.find(op => op.NumOperacion === numOperacion) || {};
 
			
			// Obtener PuntosCar
			// var PuntosCar = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar;
			
			// Filtrar para eliminar la prueba 514 solo en IDV852 o IDV851
			// if (ClaveModelo === "IDV852" || ClaveModelo === "IDV851") {
			// 	PuntosCar.results = PuntosCar.results.filter(item => item.IdPrueba !== "514");
			// }
			
			// Ordenar para que 514.01 aparezca antes en IDV852
			// if (ClaveModelo === "IDV852") {
			// 	PuntosCar.results.sort((a, b) => {
			// 		if (a.IdPrueba === "514.01") return -1;
			// 		if (b.IdPrueba === "514.01") return 1;
			// 		return 0;
			// 	});
			// }

			var numeroCaracterisicas = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results.length;

			for (var i = 0; i < numeroCaracterisicas ; i ++){

				var result = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i];
 
				if (!("ValorODATA" in result)) {
					result.ValorODATA = result.Valor;
				}
				sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].CodigoODATA = 
					sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo;
		        sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].GrupoCodigosODATA= 
		        	sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].GrupoCodigos;
		        sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].NotaInspeccionODATA= 
		        	sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].NotaInspeccion;
		        //Cambios 29/10/2020
		        sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].InfoAdicional1ODATA= 
		        	sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].InfoAdicional1;	

				if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].ProcMuestreo === "ZPROC1" ){

						var toleranciaInf = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].ToleranciaInf;
						var toleranciaSup = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].ToleranciaSup;
						var unit = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Unit1;

						var oLabelTitulo = new sap.m.Label({
												design:"Bold",
												//class: "sapUiSmallMargin",
												text: sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].TxtCaract

											});				
						var oVboxTitulo = new sap.m.VBox({
							               			alignItems:"Center",
													alignContent:"Center",
													justifyContent:"Center"}); 

						oVboxTitulo.addItem(oLabelTitulo);

						var hboxTitulo = new sap.m.HBox({ width: "100%",
													
													alignItems:"Start",
													alignContent:"Start",
													justifyContent:"Start"
													}); 
						
						hboxTitulo.addItem(oVboxTitulo);

						var titulo = new sap.m.InputListItem({
							
							content:[
									hboxTitulo
							]

						});	

						oList.addItem(titulo);

						var oLabelTolInf = new sap.m.Label({
												design:"Bold",
												//class: "sapUiSmallMargin",
												text: parseFloat(toleranciaInf)

											});				

						value = parseFloat(sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].ValorODATA);

						if (isNaN(value)){

							value = "" ;
							valueState = "None";

						} else {
							 if ( parseFloat(toleranciaInf) <= value && value <= parseFloat(toleranciaSup)){
							 	valueState = "None";
							 	ValueStateText = "";
							 } else {
							 	valueState = "Error";
							 	ValueStateText = error_fuera_de_tolerancias;
							 }
						}

						var inputTolReal =	new sap.m.Input({
												type: "Number",
												width : "80%",
												change : cambioCaracteristica,
												value : value, //parseFloat(sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Valor),
												valueState: valueState,
												valueStateText :  ValueStateText
												//margin :"25%"
												//valuestate: "Error" 
											});
						var labelTolSup = new sap.m.Label({
												design:"Bold",
												//class:"sapUiSmallMargin",
												text: parseFloat(toleranciaSup) + ` ${unit}`

											});
						icon = "sap-icon://write-new-document";
						if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].NotaInspeccionODATA !== ""){
							icon = "sap-icon://request";
						}

						var botonTexto = new sap.m.Button({
												icon: icon,
												press: insertDialog
											});
						


						var oVbox1 = new sap.m.VBox({
							                        //width: "100%",
													alignItems:"Center",
													alignContent:"Center",
													justifyContent:"Center"}); 
						var oVbox2 = new sap.m.VBox({width: "100%",
													alignItems:"Center",
													alignContent:"Center",
													justifyContent:"Center"}); 
						var oVbox3 = new sap.m.VBox({width: "100%",
													alignItems:"Center",
													alignContent:"Center",
													justifyContent:"Center"}); 
						var oVbox4 = new sap.m.VBox({width: "60%",
													alignItems:"Center",
													alignContent:"Center",
													justifyContent:"Center"}); 

						oVbox1.addItem(oLabelTolInf);
						oVbox2.addItem(inputTolReal);
						oVbox3.addItem(labelTolSup);
						oVbox4.addItem(botonTexto);
						var hbox = new sap.m.HBox({ width: "100%",
													
													alignItems:"Center",
													alignContent:"Center",
													justifyContent:"Center"}); 
						hbox.addItem(oVbox1);
						hbox.addItem(oVbox2);
						hbox.addItem(oVbox3);
						hbox.addItem(oVbox4);

						var item = new sap.m.InputListItem({

							content:[
								
								hbox
								
							]
						});
						
						
					oList.addItem(item);
				
				} else if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].ProcMuestreo === "ZPROC4"){
					CarMaestra = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].CarMaestra;		
					switch (CarMaestra){

						case "10000003":
							
							var oLabelTitulo = new sap.m.Label({
													design:"Bold",
													//class: "sapUiSmallMargin",
													text: sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].TxtCaract

												});				
							var oVboxTitulo = new sap.m.VBox({
								               			alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"}); 

							oVboxTitulo.addItem(oLabelTitulo);

							var hboxTitulo = new sap.m.HBox({ width: "100%",
														
														alignItems:"Start",
														alignContent:"Start",
														justifyContent:"Start"
														}); 
							
							hboxTitulo.addItem(oVboxTitulo);

							var titulo = new sap.m.InputListItem({
								
								content:[
										hboxTitulo
								]

							});	

							oList.addItem(titulo);

							InfoAdicional1Text = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].InfoAdicional1;

							var inputTolReal =	new sap.m.Input({
													width : "80%",
													change : cambioCaracteristicaActuator,
													value : InfoAdicional1Text, //parseFloat(sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Valor),
													//En principio no pongo valueState ni ValueState text pero si hay que validar este campo es difícil 
													//porque es alfanumérico, lleva guiones, etc...
													//valueState: valueState,
													//valueStateText :  ValueStateText
													//margin :"25%"
													//valuestate: "Error" 
												});
							
							icon = "sap-icon://write-new-document";
							if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].NotaInspeccionODATA !== ""){
								icon = "sap-icon://request";
							}

							var botonTexto = new sap.m.Button({
													icon: icon,
													press: insertDialog
												});
							
							var oVbox2 = new sap.m.VBox({width: "100%",
														alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"}); 
							var oVbox4 = new sap.m.VBox({width: "60%",
														alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"}); 

							oVbox2.addItem(inputTolReal);
							
							oVbox4.addItem(botonTexto);
							var hbox = new sap.m.HBox({ width: "100%",
														
														alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"}); 
							
							hbox.addItem(oVbox2);
							hbox.addItem(oVbox4);

							var item = new sap.m.InputListItem({

								content:[
									
									hbox
									
								]
							});
						break;
						
						// Característica FAIL MODE
						case "10000006":

							var oLabelTitulo = new sap.m.Label({
													design:"Bold",
													//class: "sapUiSmallMargin",
													text: sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].TxtCaract

												});				
							var oVboxTitulo = new sap.m.VBox({
								               			alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"}); 

							oVboxTitulo.addItem(oLabelTitulo);

							var hboxTitulo = new sap.m.HBox({ width: "100%",
														
														alignItems:"Start",
														alignContent:"Start",
														justifyContent:"Start"
														}); 
							
							hboxTitulo.addItem(oVboxTitulo);

							var titulo = new sap.m.InputListItem({
								
								content:[
										hboxTitulo
								]

							});	

							oList.addItem(titulo);

							var selectFailMode =	new sap.m.Select({
														width : "auto",
														change : cambioCaracteristicaFailMode//,
														// items :[
														// 	path: "/FailModeCatalog",

														// 	] //parseFloat(sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Valor),
													//En principio no pongo valueState ni ValueState text pero si hay que validar este campo es difícil 
													//porque es alfanumérico, lleva guiones, etc...
													//valueState: valueState,
													//valueStateText :  ValueStateText
													//margin :"25%"
													//valuestate: "Error" 
												});
							selectFailMode.setModel(oModelFailMode);

							var oItemSelectTemplate = new sap.ui.core.Item({
					            key: "{Codigo}",
					            text: "{Resultado}"
					        }); //Define the template for select items
							
					        selectFailMode.setModel(oModelFailMode);// set model to Select element
					        selectFailMode.bindAggregation("items", "/FailModeCatalog", oItemSelectTemplate);

							//COMPROBAR estas dos líneas de debajo, ponen la key que venga del oData como seleccionada, si no viene nada, selecciona "", que es una de las key del modelo.
							var key = "";
							key = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo !== '' ? 
							sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo 
							: 
							sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].PropuestaValor;

							selectFailMode.setSelectedKey(key);
							sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].CodigoODATA = key;
							sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].GrupoCodigosODATA= "FAILMODE";

							var oVbox2 = new sap.m.VBox({width: "100%",
														alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"});

							console.log("selectFailMode", selectFailMode);

							oVbox2.addItem(selectFailMode);
							

							icon = "sap-icon://write-new-document";
							if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].NotaInspeccionODATA !== ""){
								icon = "sap-icon://request";
							}

							var textoTextos =new sap.m.Button({
													icon:icon,
													press: insertDialog
												});												

							var oVboxTexto = new sap.m.VBox({ width :"90%",
								               			alignItems:"End",
														alignContent:"End",
														justifyContent:"End"});

							oVboxTexto.addItem(textoTextos);

							var hbox = new sap.m.HBox({ width: "94%",
														
														alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"
														}); 

							hbox.addItem(oVbox2);
							hbox.addItem(oVboxTexto);

							var item = new sap.m.InputListItem({
								content: [
														
										hbox

									]
								
								} );
						break;

						// Característica POSITION.
						case "10000007":

							var oLabelTitulo = new sap.m.Label({
													design:"Bold",
													//class: "sapUiSmallMargin",
													text: sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].TxtCaract

												});				
							var oVboxTitulo = new sap.m.VBox({
								               			alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"}); 

							oVboxTitulo.addItem(oLabelTitulo);

							var hboxTitulo = new sap.m.HBox({ width: "100%",
														
														alignItems:"Start",
														alignContent:"Start",
														justifyContent:"Start"
														}); 
							
							hboxTitulo.addItem(oVboxTitulo);

							var titulo = new sap.m.InputListItem({
								
								content:[
										hboxTitulo
								]

							});	

							oList.addItem(titulo);


							var selectedA = false;
							var selectedB = false;
							var selectedC = false;
							var selectedD = false;

							if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "A"){
								selectedA  = true;
							}

							if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "B"){
								selectedB  = true;
							}

							if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "C"){
								selectedC  = true;
							}

							if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "D"){
								selectedD  = true;
							}


							// De momento vamos a tratar de utilizar la misma función para la selección de cada checkbox, cambioCaracteristica
							var checkBoxA = new sap.m.CheckBox( {
											selected: selectedA,
											select: cambioCaracteristica,
											text:"A"
										});

							var oVboxCHA = new sap.m.VBox({
								               			alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"
										});
											

							oVboxCHA.addItem(checkBoxA);

							var checkBoxB = new sap.m.CheckBox({
											selected: selectedB, 
											select: cambioCaracteristica,
											text:"B"
										} );

							var oVboxCHB = new sap.m.VBox({
								                        class: "sapUiSmallMarginBeginEnd",
								               			alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"});

							oVboxCHB.addItem(checkBoxB);

							var checkBoxC = new sap.m.CheckBox( {
											selected: selectedC,
											select: cambioCaracteristica,
											text:"C"
										});

							var oVboxCHC = new sap.m.VBox({
								               			alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"
										});
											

							oVboxCHC.addItem(checkBoxC);

							var checkBoxD = new sap.m.CheckBox({
											selected: selectedD, 
											select: cambioCaracteristica,
											text:"D"
										} );

							var oVboxCHD = new sap.m.VBox({
								                        class: "sapUiSmallMarginBeginEnd",
								               			alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"});

							oVboxCHD.addItem(checkBoxD);

							icon = "sap-icon://write-new-document";
							if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].NotaInspeccionODATA !== ""){
								icon = "sap-icon://request";
							}

							var textoTextos =new sap.m.Button({
													icon:icon,
													press: insertDialog
												});												

							var oVboxTexto = new sap.m.VBox({ width :"90%",
								               			alignItems:"End",
														alignContent:"End",
														justifyContent:"End"});

							oVboxTexto.addItem(textoTextos);

							var hboxTextos = new sap.m.HBox({ width: "94%",
														
														alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"
														}); 
							
							// hboxTextos.addItem(checkBoxNoPasa);
							// hboxTextos.addItem(checkBoxPasa);
							// hboxTextos.addItem(textoTextos);

							hboxTextos.addItem(oVboxCHA);
							hboxTextos.addItem(oVboxCHB);
							hboxTextos.addItem(oVboxCHC);
							hboxTextos.addItem(oVboxCHD);
							hboxTextos.addItem(oVboxTexto);

							var item = new sap.m.InputListItem({
								content: [
														
										hboxTextos

									]
								
								} );

						break;

						default:

							var oLabelTitulo = new sap.m.Label({
													design:"Bold",
													//class: "sapUiSmallMargin",
													text: sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].TxtCaract

												});				
							var oVboxTitulo = new sap.m.VBox({
								               			alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"}); 

							oVboxTitulo.addItem(oLabelTitulo);

							var hboxTitulo = new sap.m.HBox({ width: "100%",
														
														alignItems:"Start",
														alignContent:"Start",
														justifyContent:"Start"
														}); 
							
							hboxTitulo.addItem(oVboxTitulo);

							var titulo = new sap.m.InputListItem({
								
								content:[
										hboxTitulo
								]

							});	

							oList.addItem(titulo);


							var selectedPasa = false;

							var selectedNoPasa = false;

							if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "NO"){
								selectedNoPasa  = true;
							}

							if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].Codigo === "OK"){
								selectedPasa  = true;
							}

							var checkBoxNoPasa = new sap.m.CheckBox( {
											selected: selectedNoPasa,
											select: cambioCaracteristica,
											text:"NO PASA"
										} );

							var oVboxCHNoPasa = new sap.m.VBox({
								               			alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"});
											

							oVboxCHNoPasa.addItem(checkBoxNoPasa);

							var checkBoxPasa = new sap.m.CheckBox({
											selected: selectedPasa, 
											select: cambioCaracteristica,
											text:"PASA"
										} );

							var oVboxCHPasa = new sap.m.VBox({
								                        class: "sapUiSmallMarginBeginEnd",
								               			alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"});

							oVboxCHPasa.addItem(checkBoxPasa);

							icon = "sap-icon://write-new-document";
							if (sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i].NotaInspeccionODATA !== ""){
								icon = "sap-icon://request";
							}

							var textoTextos =new sap.m.Button({
													icon:icon,
													press: insertDialog
												});												

							var oVboxTexto = new sap.m.VBox({ width :"90%",
								               			alignItems:"End",
														alignContent:"End",
														justifyContent:"End"});

							oVboxTexto.addItem(textoTextos);

							var hboxTextos = new sap.m.HBox({ width: "94%",
														
														alignItems:"Center",
														alignContent:"Center",
														justifyContent:"Center"
														}); 
							
							// hboxTextos.addItem(checkBoxNoPasa);
							// hboxTextos.addItem(checkBoxPasa);
							// hboxTextos.addItem(textoTextos);

							hboxTextos.addItem(oVboxCHPasa);
							hboxTextos.addItem(oVboxCHNoPasa);
							hboxTextos.addItem(oVboxTexto);

							var item = new sap.m.InputListItem({
								content: [
														
										hboxTextos

									]
								
								} );					
 						
						break;		
					}
					oList.addItem(item);
				}
			}

			sap.ui.getCore().getModel("operacion").setProperty("/viewList", oList);
		},

		cambioCaracteristica: function(oEvent){

			var busyDialog = new sap.m.BusyDialog();
			busyDialog.open();

			var oResourceBundle =this.getModel("i18n").getResourceBundle("i18n");
			
			var error_fuera_de_tolerancias = oResourceBundle.getText("error_fuera_de_tolerancias");

			var value;

			var toleranciaInf = 0;
			var toleranciaSup = 0;

			var caracteristicaModificar = 0;
			var caracteristicaModificada = 0 ;

			if (oEvent.sId === "select"){

				var longitudItemsLista = oEvent.getSource().oParent.oParent.oParent.oParent.getItems().length;

				for (var r = 3; r < longitudItemsLista ; r++){

						if ( oEvent.oSource.oParent.oParent.oParent.sId === oEvent.getSource().oParent.oParent.oParent.oParent.mAggregations.items[r].sId ){

							caracteristicaModificada = caracteristicaModificar;
							var item = r;

						}

						caracteristicaModificar ++;
						r++;
				}

				var cambio  = oEvent.oSource.mProperties.text;
				var seleccionar = oEvent.getParameters("select");

				if (seleccionar.selected === true && cambio === "NO PASA") {
 
					// Desmarcar checkbox "PASA"
					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0]
					.getItems()[0].getItems()[0].setSelected(false);
					
					var current = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada];
					var next = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada + 1];
					
					current.ValorODATA = "";
					current.CodigoODATA = "NO";
					current.GrupoCodigosODATA = "ZAMPO";
					
					// Si es la prueba 511 y el siguiente ValorODATA es "" o "0", lo limpiamos
					if (current.IdPrueba === "511" && (next?.ValorODATA === "" || next?.ValorODATA === "0")) {
						next.ValorODATA = "";
						
						const oList = sap.ui.getCore().getModel("operacion").getProperty("/viewList");
						const items = oList.getItems();
						const indexVisual = item + 2;
						
						const siguienteItem = items[indexVisual];
						if (siguienteItem) {
							try {
								const hbox = siguienteItem.getContent()[0];
								const vbox = hbox.getItems()[1];
								const input = vbox.getItems()[0];
								if (input && input.setValue) {
									input.setValue(""); // borrar visualmente solo si el valor es "" o "0"
								}
							} catch (e) {
								console.warn("No se pudo limpiar el input siguiente visualmente:", e);
							}
						}
					}

				} else if (	seleccionar.selected === true && cambio === "PASA"){ //Antes: } else if (	seleccionar && cambio === "PASA"){
					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[1].getItems()[0].setSelected(false); // VBox[1] -> "NO PASA"
					var current = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada];
					var next = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada + 1];
					 
					current.ValorODATA = "";
					current.CodigoODATA = "OK";
					current.GrupoCodigosODATA = "ZAMPO";
					 
					// Si es la prueba 511 y el siguiente valor está vacío, asignar "0" y mostrarlo en pantalla
					if (current.IdPrueba === "511" && next?.ValorODATA === "") {
						next.ValorODATA = "0";
						 
						const oList = sap.ui.getCore().getModel("operacion").getProperty("/viewList");
						const items = oList.getItems();
						 
						// Calculamos la posición visual del siguiente Input
						const indexVisual = item + 2; // porque cada característica tiene título y contenido
						 
						const siguienteItem = items[indexVisual];
						if (siguienteItem) {
							try {
							const hbox = siguienteItem.getContent()[0]; // HBox
							const vbox = hbox.getItems()[1];            // VBox que contiene el Input
							const input = vbox.getItems()[0];           // Input
							if (input && input.setValue) {
							input.setValue("0");
							}
							} catch (e) {
							console.warn("No se pudo actualizar el input siguiente visualmente:", e);
							}
						}
					}

				} else if (	seleccionar && cambio === "A"){

					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[1].getItems()[0].setSelected(false);
					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[2].getItems()[0].setSelected(false);
					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[3].getItems()[0].setSelected(false);

					sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].ValorODATA = "";
					sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].CodigoODATA = "A";
			        sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].GrupoCodigosODATA= "POSITION";

				} else if (	seleccionar && cambio === "B"){

					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[0].getItems()[0].setSelected(false);
					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[2].getItems()[0].setSelected(false);
					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[3].getItems()[0].setSelected(false);

					sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].ValorODATA = "";
					sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].CodigoODATA = "B";
			        sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].GrupoCodigosODATA= "POSITION";

				} else if (	seleccionar && cambio === "C"){

					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[0].getItems()[0].setSelected(false);
					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[1].getItems()[0].setSelected(false);
					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[3].getItems()[0].setSelected(false);

					sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].ValorODATA = "";
					sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].CodigoODATA = "C";
			        sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].GrupoCodigosODATA= "POSITION";

				} else if (	seleccionar && cambio === "D"){

					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[0].getItems()[0].setSelected(false);
					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[1].getItems()[0].setSelected(false);
					this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0].getItems()[2].getItems()[0].setSelected(false);

					sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].ValorODATA = "";
					sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].CodigoODATA = "D";
			        sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].GrupoCodigosODATA= "POSITION";

				} else if (seleccionar.selected === false) {

					console.log('SE DESSELECCIONÓ')
					sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].Valor = "";
					sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].CodigoODATA = "";
			        sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].GrupoCodigosODATA= "";
					var current = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada];
					var next = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada + 1];
					if (current.IdPrueba === "511" && next?.ValorODATA === "0") {
						next.ValorODATA = "";
						const oList = sap.ui.getCore().getModel("operacion").getProperty("/viewList");
						const items = oList.getItems();
						 
						// Calculamos la posición visual del siguiente Input
						const indexVisual = item + 2; // porque cada característica tiene título y contenido
						 
						const siguienteItem = items[indexVisual];
						if (siguienteItem) {
							try {
								const hbox = siguienteItem.getContent()[0]; // HBox
								const vbox = hbox.getItems()[1];            // VBox que contiene el Input
								const input = vbox.getItems()[0];           // Input
								if (input && input.setValue) {
									input.setValue("");
								}
							} catch (e) {
								console.warn("No se pudo actualizar el input siguiente visualmente:", e);
							}
						}
						 // Refrescar también en limpieza
					}
				}

			} else if (oEvent.sId === "change"){
                
                var valor = oEvent.mParameters.newValue;

                var longitudItemsLista = oEvent.getSource().oParent.oParent.oParent.oParent.getItems().length;

                for (var r = 3; r < longitudItemsLista ; r++){

						if ( oEvent.getSource().oParent.oParent.oParent.sId === oEvent.getSource().oParent.oParent.oParent.oParent.mAggregations.items[r].sId ){

							caracteristicaModificada = caracteristicaModificar;
							var item = r;
						}

						caracteristicaModificar ++;
						r++;
				}
                
				toleranciaInf =  this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0]
						.getItems()[0].getItems()[0].getText();
				toleranciaSup = this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0]
						.getItems()[2].getItems()[0].getText();
				value = parseFloat(oEvent.mParameters.newValue);

					if (isNaN(value)){

						value = "" ;
						this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0]
							.getItems()[1].getItems()[0].setValueState("None");
						this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0]
							.getItems()[1].getItems()[0].setValueStateText("");	
					} else {
						 if ( parseFloat(toleranciaInf) <= value && value <= parseFloat(toleranciaSup)){
						 	this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0]
							.getItems()[1].getItems()[0].setValueState("None");
							this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0]
							.getItems()[1].getItems()[0].setValueStateText("");
						 } else {

						this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0]
						.getItems()[1].getItems()[0].setValueState("Error");
						this.oParent.oParent.oParent.oParent.getItems()[item].getContent()[0]
						.getItems()[1].getItems()[0].setValueStateText(error_fuera_de_tolerancias);
						 	
						 }
					}
				console.log("Seleccionar: ", seleccionar)
                sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].ValorODATA = valor;
                sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].CodigoODATA = "";
			    sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].GrupoCodigosODATA= "";
			        
			}
			
			//sap.m.MessageToast.show("CambiandoCaracteristica");
			busyDialog.close();
		},

		cambioCaracteristicaActuator: function(oEvent){

			var busyDialog = new sap.m.BusyDialog();
			busyDialog.open();
			var InfoAdicional1 = oEvent.mParameters.newValue;

			var caracteristicaModificar = 0;
			var caracteristicaModificada = 0;

			var longitudItemsLista = oEvent.getSource().oParent.oParent.oParent.oParent.getItems().length;

            for (var r = 3; r < longitudItemsLista ; r++){

					if ( oEvent.getSource().oParent.oParent.oParent.sId === oEvent.getSource().oParent.oParent.oParent.oParent.mAggregations.items[r].sId ){

						caracteristicaModificada = caracteristicaModificar;
						var item = r;
					}

					caracteristicaModificar ++;
					r++;
			}	

			sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].InfoAdicional1ODATA = InfoAdicional1;
            sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].CodigoODATA = "BNUM";
			sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].GrupoCodigosODATA= "BATCHNUM";

			busyDialog.close();
		},

		cambioCaracteristicaFailMode: function(oEvent){

			// Pendiente implemetar, mejor con un ejemplo.
			var busyDialog = new sap.m.BusyDialog();
			busyDialog.open();

			var codigoSeleccionado  = oEvent.mParameters.selectedItem.getKey();
 				
			var caracteristicaModificar = 0;
			var caracteristicaModificada = 0;

			var longitudItemsLista = oEvent.getSource().oParent.oParent.oParent.oParent.getItems().length;

            for (var r = 3; r < longitudItemsLista ; r++){

					if ( oEvent.getSource().oParent.oParent.oParent.sId === oEvent.getSource().oParent.oParent.oParent.oParent.mAggregations.items[r].sId ){

						caracteristicaModificada = caracteristicaModificar;
						var item = r;
					}

					caracteristicaModificar ++;
					r++;
			}	

            sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].CodigoODATA = codigoSeleccionado;
			sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].GrupoCodigosODATA= "FAILMODE";


			busyDialog.close();
		},

		insertDialog: function (oEvent) {

			var that = this;

			var oResourceBundle = this.getModel("i18n").getResourceBundle("i18n");
			
			var label_nota_de_la_inspeccion = oResourceBundle.getText("label_nota_de_la_inspeccion");
			var label_add_note = oResourceBundle.getText("label_add_note");
			var label_aceptar  = oResourceBundle.getText("label_aceptar");
			var label_cancelar = oResourceBundle.getText("label_cancelar");

			var busyDialog = new sap.m.BusyDialog();
			busyDialog.open();

			var caracteristicaModificar = 0;
			var caracteristicaModificada = 0 ;

			var longitudItemsLista = oEvent.getSource().oParent.oParent.oParent.oParent.getItems().length;

			for (var r = 3; r < longitudItemsLista ; r++){

						if ( oEvent.oSource.oParent.oParent.oParent.sId === oEvent.oSource.oParent.oParent.oParent.oParent.mAggregations.items[r].sId){

							caracteristicaModificada = caracteristicaModificar;
							var item = r;
						}

						caracteristicaModificar ++;
						r++;
				}

			var dialog = new Dialog({
				title: label_nota_de_la_inspeccion,
				type: "Message",
				content: [
					new Label({
						text:  label_add_note + ":",
						labelFor: "submitDialogTextarea"
					}),
					new TextArea("submitDialogTextarea", {
						//liveChange: function (oEvent) {
						
						//	var sText = oEvent.getParameter("value");
							//var parent = oEvent.getSource().getParent();

							//parent.getBeginButton().setEnabled(sText.length > 0);
						//},
						width: "100%",
						value: sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].NotaInspeccionODATA 
					})
				],
				endButton: new Button({
					text: label_aceptar,
					enabled: true,
					press: function () {
						var sText = sap.ui.getCore().byId("submitDialogTextarea").getValue();


						//No mostrar mensaje vacío. 18/01/2021
						if (sText.length > 0){
							
							MessageToast.show("Texto: " + sText);
						
						}

						sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[caracteristicaModificada].NotaInspeccionODATA = sText;
						var oList = sap.ui.getCore().getModel("operacion").getProperty("/viewList");
						var longitudContenidoItemLista = oList.getItems()[item].getContent()[0].getItems().length;
						//lógica para poner el icono que corresponda en el botón de texto cuando se pulsa acpetar en el diálogo.
						if( sText === ""){
							//botón con icono vacío
							oList.getItems()[item].getContent()[0].getItems()[longitudContenidoItemLista - 1].getItems()[0].setIcon("sap-icon://write-new-document");
						}else{
							//botón con icono relleno.
							oList.getItems()[item].getContent()[0].getItems()[longitudContenidoItemLista - 1].getItems()[0].setIcon("sap-icon://request");
						}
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
			busyDialog.close();
			dialog.open();
		},


		grabar: function(oEvent){
			var busyDialog = new sap.m.BusyDialog();
			busyDialog.open();
			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			var error_fuera_tolerancias = oResourceBundle.getText("error_fuera_tolerancias");
			var numeroCaracteristicas = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results.length;
			var numeroCaracteristicas = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results.length;
			var fueraDeTolerancia = false;
			
			for (var i = 0; i < numeroCaracteristicas; i++) {
				console.log('MODEL: ', i, 'VALORES: ', sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i]);
			
				var puntoInspeccion = sap.ui.getCore().getModel("operacion").oData.puntosInspeccion.PuntosCar.results[i];
			
				puntoInspeccion.Valor = puntoInspeccion.ValorODATA;
				puntoInspeccion.Codigo = puntoInspeccion.CodigoODATA;
				puntoInspeccion.GrupoCodigos = puntoInspeccion.GrupoCodigosODATA;
				puntoInspeccion.NotaInspeccion = puntoInspeccion.NotaInspeccionODATA;
				puntoInspeccion.InfoAdicional1 = puntoInspeccion.InfoAdicional1ODATA;
			
				var value = parseFloat(puntoInspeccion.Valor);
				var toleranciaInf = parseFloat(puntoInspeccion.ToleranciaInf);
				var toleranciaSup = parseFloat(puntoInspeccion.ToleranciaSup);
			
				if (value < toleranciaInf || value > toleranciaSup) {
					fueraDeTolerancia = true;
					break; // Detenemos el bucle en el primer error encontrado
				}
			}
			
			// Si hay un valor fuera de tolerancia, mostrar el diálogo de error y no avanzar
			if (fueraDeTolerancia) {
				var dialog = new sap.m.Dialog({
					title: 'Error',
					type: 'Message',
					content: new sap.m.Text({ text: error_fuera_tolerancias }),
					endButton: new sap.m.Button({
						text: 'Cerrar',
						press: function () { dialog.close(); }
					}),
					afterClose: function () { 
						dialog.destroy();
						busyDialog.close();
					}
				});
				dialog.open();

			} else {
				// Si todos los valores están dentro de tolerancia, permitir la navegación
				sap.ui.getCore().getModel("operacion").setProperty("/haPasadoPorCaracteristicas", true);
				this.getView().byId("buttonNavigateGrabar").fireEvent("press");
				busyDialog.close();
			}
		},

		timeout: function (ms, promise) {
		  return new Promise(function(resolve, reject) {
			setTimeout(function() {
			  reject(new Error("timeout"))
			}, ms)
			promise.then(resolve, reject)
		  })
		},

		action: function (oEvent) {
			var that = this;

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