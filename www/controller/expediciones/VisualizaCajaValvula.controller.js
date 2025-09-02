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
	return Controller.extend("Expediciones.controller.VisualizaCajaValvula", {
		/**
		 * Called when a controller is instantiated and its View controls (if available) are already created.
		 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
		 * @memberOf Expediciones.view.VisualizaCajaValvula
		 */

		onBeforeRendering: function () {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			eventBus.subscribe("canalVerCerradaValvula", "navegarVerCerradaValvula", this.onDataReceived, this);
			this.onDataReceived("canalVerCerradaValvula", "navegarVerCerradaValvula", sap.ui.getCore().getModel());

		},

		onDataReceived: function (a, b, c) {

			var oVerCajaValvula = sap.ui.getCore().getModel().getProperty("/cajaVisualizarValvula");

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var label_nueva_caja = oResourceBundle.getText("label_nueva_caja");
			this.getView().byId("titulo").setText(  label_nueva_caja + " (" + sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results.length + ")" );

			//Binding de los valores de la vista 
			var Ump = oVerCajaValvula.Ump;
			this.getView().byId("labelUmp").setText(Ump);

			var Pedido = oVerCajaValvula.Pedido;
			this.getView().byId("labelValvulaVisualizar_pedido").setText(Pedido);

			var Entrega = oVerCajaValvula.Entrega;
			this.getView().byId("labelValvulaVisualizar_entrega").setText(Entrega);

			var Dimension = oVerCajaValvula.Dimension;
			var array = Dimension.split("x");

			if(array[0] !== ""){
				this.getView().byId("labelValvulaVisualizar_dimension").setText(parseFloat(array[0]).toString().concat("x").concat(parseFloat(array[1]).toString()).concat("x").concat(parseFloat(array[2]).toString()));
			} else {
				this.getView().byId("labelValvulaVisualizar_dimension").setText(Dimension);
			}

			

			

			var Transporte = oVerCajaValvula.Transporte;
			this.getView().byId("labelValvulaVisualizar_transporte").setText(Transporte);

			var Ubicacion = oVerCajaValvula.Ubicacion;
			this.getView().byId("labelValvulaVisualizar_ubicacion").setText(Ubicacion);

			var Destino = oVerCajaValvula.Destino;

			// if( Destino.length > 25 ){
			// 	var a = Destino.split(" ");
			// 	if (a.length > 1  )
			// 		if(Destino.conca)
			// }


			this.getView().byId("labelValvulaViasualizar_destino").setText(Destino);

			var consecCaja = oVerCajaValvula.ConsecCaja;
			this.getView().byId("labelValvula_consecCaja").setText(consecCaja);


			var peso = 0;

			var pesoGuardar = "";

			var numComponentes = sap.ui.getCore().getModel().oData.cajaVisualizarValvula.OD8UMpIntSet.results.length;
			
			for ( var i = 0 ;  i < numComponentes ;  i ++){

			//peso = oVerCajaValvula.OD8UMpIntSet.results[i].Peso.substr(0,oVerCajaValvula.OD8UMpIntSet.results[i].Peso.indexOf("."));

			oVerCajaValvula.OD8UMpIntSet.results[i].saltoLinea = "\n";

			oVerCajaValvula.OD8UMpIntSet.results[i].PesoDos =  parseFloat(oVerCajaValvula.OD8UMpIntSet.results[i].Peso);

			peso = oVerCajaValvula.OD8UMpIntSet.results[i].PesoDos.toString();

			pesoGuardar = peso.replace(".", ",");

			oVerCajaValvula.OD8UMpIntSet.results[i].PesoDos = pesoGuardar;
			
			}

			
			var modeloItems = new sap.ui.model.json.JSONModel(oVerCajaValvula.OD8UMpIntSet);
			this.getView().byId("listaItems").setModel(modeloItems);

		},

		onInit: function () {},
		/**
		 *@memberOf Expediciones.controller.VisualizaCajaValvula
		 */
		action: function (oEvent) {
			var that = this;

			//TODO: matnener el filtro al volver atras desde la busqeuda en el listado de cajas
			sap.ui.getCore().getModel().setProperty("/listaCajas", undefined);


			if (oEvent.mParameters.id.indexOf("button0") !== -1) {
		    
		    var eventBus = sap.ui.getCore().getEventBus();
			eventBus.publish("canalListadoCajas", "navegarListaCajas", sap.ui.getCore().getModel());

			} else 
			

			if (oEvent.mParameters.id.indexOf("button1") !== -1) {

				var eventBus = sap.ui.getCore()
						.getEventBus();
					eventBus.publish("aVerValvulaCerrada", "eventaVerValvulaCerrada", sap.ui.getCore()
						.getModel());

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
