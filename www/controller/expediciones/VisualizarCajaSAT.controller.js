sap.ui.define(["sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Text",
	"sap/m/Input",
	"sap/m/Label",
	"sap/m/MessageToast",
	"sap/m/TextArea",
	"model/formatter"

], function (Controller, JSONModel, oData, Button, Dialog, Text, Input, Label, MessageToast, TextArea, formatter) {
	"use strict";
	return Controller.extend("Expediciones.controller.VisualizarCajaSAT", {
		/**
		 * Called when a controller is instantiated and its View controls (if available) are already created.
		 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
		 * @memberOf Expediciones.view.VisualizarCajaSAT
		 */

		onBeforeRendering: function () {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			eventBus.subscribe("canalVerCerradaSAT", "navegarVerCerradaSAT", this.onDataReceived, this);
			this.onDataReceived("canalVerCerradaSAT", "navegarVerCerradaSAT", sap.ui.getCore().getModel());

		},

		onDataReceived: function (a, b, c) {

			var oVerCajaSAT = sap.ui.getCore().getModel().getProperty("/cajaVisualizarSAT");

			//Binding de los valores de la vista
			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var label_nueva_caja = oResourceBundle.getText("label_nueva_caja");
			this.getView().byId("titulo").setText(  label_nueva_caja + " (" + sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results.length + ")" );

			var Ump = oVerCajaSAT.Ump;
			this.getView().byId("labelCajaSat").setText(Ump);

			var consecCaja = oVerCajaSAT.ConsecCaja;
			this.getView().byId("labelConsecCajaSat").setText(consecCaja);

			var Pedido = oVerCajaSAT.Pedido;
			this.getView().byId("labelPedidoSat").setText(Pedido);

			var Entrega = oVerCajaSAT.Entrega;
			this.getView().byId("labelEntregaSat").setText(Entrega);

						

			var Dimension = oVerCajaSAT.Dimension;
			var array = Dimension.split("x");
			
			if(array[0] !== ""){
				this.getView().byId("labelDimensionSat").setText(parseFloat(array[0]).toString().concat("x").concat(parseFloat(array[1]).toString()).concat("x").concat(parseFloat(array[2]).toString()));
			} else {
				this.getView().byId("labelDimensionSat").setText(Dimension);
			}
			

			var Transporte = oVerCajaSAT.Transporte;
			this.getView().byId("labelTransporteSat").setText(Transporte);

			var Ubicacion = oVerCajaSAT.Ubicacion;
			this.getView().byId("labelUbicacionSat").setText(Ubicacion);

			var Destino = oVerCajaSAT.Destino;
			this.getView().byId("labelDestinoSat").setText(Destino);

			var peso = 0;

			var pesoGuardar = "";

			var numComponentes = sap.ui.getCore().getModel().oData.cajaVisualizarSAT.OD8UMpIntSet.results.length;

			for ( var i = 0 ;  i < numComponentes ;  i ++){


			// 	if(cantActual%1 ===0){
			// 			   cantActual = parseInt(cantActual);
			// 	}
			// peso = oVerCajaSAT.OD8UMpIntSet.results[i].Peso.substr(0,oVerCajaSAT.OD8UMpIntSet.results[i].Peso.indexOf("."));

			oVerCajaSAT.OD8UMpIntSet.results[i].PesoDos =  parseFloat(oVerCajaSAT.OD8UMpIntSet.results[i].Peso);

			peso = oVerCajaSAT.OD8UMpIntSet.results[i].PesoDos.toString();

			pesoGuardar = peso.replace(".", ",");

			oVerCajaSAT.OD8UMpIntSet.results[i].PesoDos = pesoGuardar;
			
			}


			var modeloItems = new sap.ui.model.json.JSONModel(oVerCajaSAT.OD8UMpIntSet);
			this.getView().byId("listaItems").setModel(modeloItems);

		},

		onInit: function () {},
		/**
		 *@memberOf Expediciones.controller.VisualizarCajaSAT
		 */
		action: function (oEvent) {
			var that = this;
			//TODO: matnener el filtro al volver atras desde la busqeuda en el listado de cajas
			sap.ui.getCore().getModel().setProperty("/listaCajas", undefined);

			if(oEvent.mParameters.id.indexOf("button0") !== -1){

				var eventBus = sap.ui.getCore().getEventBus();
				eventBus.publish("canalListadoCajas", "navegarListaCajas", sap.ui.getCore().getModel());

			} else 
			

			if (oEvent.mParameters.id.indexOf("button1") !== -1) {

				var eventBus = sap.ui.getCore()
						.getEventBus();
				//21.10.2024. Se reemplaza la siguiente línea de código
				//no se estaba refrescando correctamente la info al entrar por el listado de cajas de expediciones
				//eventBus.publish("aVerSATCerrada", "eventaVerSATCerrada", sap.ui.getCore().getModel());
				eventBus.publish("aVerSATAbierta", "eventaVerSATAbierta", sap.ui.getCore().getModel());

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
