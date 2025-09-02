sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/odata/v2/ODataModel",
    "sap/m/Button",
    "sap/m/Dialog",
    "sap/m/Text",
    "sap/m/Input",
    "sap/m/Label",
    "sap/m/MessageToast",
    "sap/m/TextArea",
  ],
  function (
    Controller,
    JSONModel,
    oData,
    Button,
    Dialog,
    Text,
    Input,
    Label,
    MessageToast,
    TextArea,
  ) {
    "use strict";
    return Controller.extend("Expediciones.controller.NuevaCajaSAT", {
      /**
       * Called when a controller is instantiated and its View controls (if available) are already created.
       * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
       * @memberOf Expediciones.view.NuevaCajaSAT
       */
      onInit: function () {
        this.byId("page").setModel(sap.ui.getCore().getModel());
      },
      /**
       *@memberOf Expediciones.controller.NuevaCajaSAT
       */

      onBeforeRendering: function () {
        // TODO: poner event bus subsc. y que llame a  onDataReceived
        var eventBus = sap.ui.getCore().getEventBus();

        //eventBus.suscribe("aValvulaDesdeLista", "eventAValvulaDesdeLista", this.desdeLista, this);

        eventBus.subscribe(
          "pasoANuevaCajaSAT",
          "eventoPasoANuevaCajaSAT",
          this.onDataReceived,
          this,
        );
        this.onDataReceived();
      },

      onDataReceived: function () {
        sap.ui
          .getCore()
          .getModel()
          .setProperty("/desembaladoEnCajaNueva", false);

        if (
          sap.ui.getCore().getModel().oData.cajaAVisualizar !== undefined &&
          sap.ui.getCore().getModel().getProperty("/nuevaUmp") !== true
        ) {
          this.getView()
            .byId("labelSAT_caja")
            .setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump);

          var oResourceBundle = this.getOwnerComponent()
            .getModel("i18n")
            .getResourceBundle();
          var textStr = oResourceBundle.getText("label_nueva_caja");

          var text =
            textStr +
            "(" +
            sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet
              .results.length +
            ")";

          this.getView().byId("titulo").setText(text);

          this.getView()
            .byId("labelSAT_entrega")
            .setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Entrega);
          this.getView()
            .byId("labelSAT_pedido")
            .setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Pedido);

          var array = sap.ui
            .getCore()
            .getModel()
            .oData.cajaAVisualizar.Dimension.split("x");

          if (array[0] !== "") {
            this.getView()
              .byId("labelSAT_dimension")
              .setText(
                parseFloat(array[0])
                  .toString()
                  .concat("x")
                  .concat(parseFloat(array[1]).toString())
                  .concat("x")
                  .concat(parseFloat(array[2]).toString()),
              );
          } else {
            this.getView()
              .byId("labelSAT_dimension")
              .setText(
                sap.ui.getCore().getModel().oData.cajaAVisualizar.Dimension,
              );
          }

          this.getView()
            .byId("labelSAT_transporte")
            .setText(
              sap.ui.getCore().getModel().oData.cajaAVisualizar.Transporte,
            );
          this.getView()
            .byId("labelSAT_ubicacion")
            .setText(
              sap.ui.getCore().getModel().oData.cajaAVisualizar.Ubicacion,
            );
          this.getView()
            .byId("labelSAT_destino")
            .setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Destino);

          this.getView()
            .byId("labelSAT_consecCaja")
            .setText(
              sap.ui.getCore().getModel().oData.cajaAVisualizar.ConsecCaja,
            );

          var peso = 0;

          var pesoGuardar = "";

          var numComponentes = sap.ui.getCore().getModel().oData.cajaAVisualizar
            .OD8UMpIntSet.results.length;

          for (var i = 0; i < numComponentes; i++) {
            // 	if(cantActual%1 ===0){
            // 			   cantActual = parseInt(cantActual);
            // 	}
            // peso = oVerCajaSAT.OD8UMpIntSet.results[i].Peso.substr(0,oVerCajaSAT.OD8UMpIntSet.results[i].Peso.indexOf("."));

            sap.ui
              .getCore()
              .getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[
              i
            ].PesoDos = parseFloat(
              sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet
                .results[i].Peso,
            );

            peso = sap.ui
              .getCore()
              .getModel()
              .oData.cajaAVisualizar.OD8UMpIntSet.results[i].PesoDos.toString();

            pesoGuardar = peso.replace(".", ",");

            sap.ui
              .getCore()
              .getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[
              i
            ].PesoDos = pesoGuardar;
          }

          this.byId("listItem_SAT").setModel(sap.ui.getCore().getModel());

          // var oData = {
          // 	"Propiedades": [{
          // 		"Ump": sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[0].ItemPed,
          // 		"UmpInterior": sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[0].UmpInt,
          // 		"Peso": sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[0].Peso
          // 	}]

          // };
        } else {
          //sap.ui.getCore().getModel().setProperty("/DesdeLista", false);

          var ump = sap.ui.getCore().getModel().oData.PropiedadesCaja.Ump;
          this.getView().byId("listItem_SAT").setModel(null);
          if (ump === undefined) {
            ump = sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump;
          }

          this.llamarDetallesUmp(ump);

          // 	this.getView().byId("labelSAT_entrega").setText(sap.ui.getCore().getModel().oData.CajaSeleccionada.Entrega);
          // 	this.getView().byId("labelSAT_pedido").setText(sap.ui.getCore().getModel().oData.PropiedadesCaja.Pedido);
          // 	this.getView().byId("labelSAT_dimension").setText(sap.ui.getCore().getModel().oData.PropiedadesCaja.Dimension);
          // 	this.getView().byId("labelSAT_transporte").setText(sap.ui.getCore().getModel().oData.PropiedadesCaja.Transporte);
          // 	this.getView().byId("labelSAT_ubicacion").setText(sap.ui.getCore().getModel().oData.PropiedadesCaja.Ubicacion);
          // 	this.getView().byId("labelSAT_destino").setText(sap.ui.getCore().getModel().oData.PropiedadesCaja.Destino);

          // 	var oData = {
          // 		"Propiedades": [{
          // 			"Ump": sap.ui.getCore().getModel().oData.PropiedadesCaja.Ump,
          // 			"UmpInterior": sap.ui.getCore().getModel().oData.PropiedadesCaja.UmpInterior,
          // 			"Peso": sap.ui.getCore().getModel().oData.PropiedadesCaja.Peso
          // 		}]

          // 	};

          // }

          // var oModel = new JSONModel(oData);
          // this.byId("listItem_SAT").setModel(oModel);
        }
      },

      llamarDetallesUmp: function (ump) {
        var that = this;
        sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
        //INICIO LLAMADA ODATA
        var url = sap.ui.getCore().getModel().oData.Ip;

        var oResourceBundle = this.getOwnerComponent()
          .getModel("i18n")
          .getResourceBundle();

        var errorServer = oResourceBundle.getText("error_connection_server");

        var label_nueva_caja = oResourceBundle.getText("label_nueva_caja");

        var list_box_empty = oResourceBundle.getText("list_box_empty");

        this.timeout(5000, fetch(url))
          .then(function (response) {
            // process response
            //}).catch(function(error) {
            // might be a timeout error
            //})

            //this.comprobarConexion(url, 0, 1000).then( image => {
            console.log("Conexión con server SAP establecida.");

            OData.request(
              {
                requestUri:
                  sap.ui.getCore().getModel().oData.Ip +
                  "/sap/opu/odata/SAP/ZQR003_SRV/",
                method: "GET",
                user: sap.ui.getCore().getModel().oData.SapUser,
                password: sap.ui.getCore().getModel().oData.SapPassword,
                headers: {
                  "X-Requested-With": "XMLHttpRequest",
                  "Content-Type": "application/xml; appication/json",
                  DataServiceVersion: "2.0",
                  "X-CSRF-Token": "Fetch",
                  "sap-client": sap.ui.getCore().getModel().oData.client,
                },
              },
              function (data, response) {
                var header_xcsrf_token = response.headers["x-csrf-token"];

                var pushdata = {
                  Ump: ump,
                  OD8UMpIntSet: [],
                };

                var oHeaders = {
                  "x-csrf-token": header_xcsrf_token,
                  Accept: "application/json",
                };

                var request = {
                  headers: {
                    "X-Requested-With": "XMLHttpRequest",
                    Accept: "application/json",
                    "Content-Type": "application/json",
                    DataServiceVersion: "2.0",
                    "X-CSRF-token": header_xcsrf_token,
                    "sap-client": sap.ui.getCore().getModel().oData.client,
                  },
                  requestUri:
                    sap.ui.getCore().getModel().oData.Ip +
                    "/sap/opu/odata/SAP/ZQR003_SRV/OD8InfTotUMpSet",
                  method: "POST",
                  data: pushdata, //JSON.stringify(pushData)
                };
                OData.request(
                  request,
                  function (data, oEvent) {
                    //Success Callback

                    if (parseFloat(data.Lognumber) === 0) {
                      that.checkError(data.Lognumber);
                    }
                    if (data.OD8UMpIntSet.results[0] !== undefined) {
                      // if (data.OD8UMpIntSet.results[0].Valvula === "") {
                      // 	sap.ui.getCore().getModel().setProperty("/cajaAVisualizar", data);
                      // 	//that.getView().byId("buttonGoSAT").fireEvent("press");
                      // } else {
                      //that.getView().byId("buttonGoValvulas").fireEvent("press");
                      var language = sap.ui
                        .getCore()
                        .getModel()
                        .getProperty("/Language");

                      // Iterar sobre los resultados para añadir DynamicTitle
                      data.OD8UMpIntSet.results.forEach(function (item) {
                        item.DynamicTitle =
                          language === "EN"
                            ? item.DescripcionTipoEn
                            : item.DescripcionTipoEs;
                      });
                      sap.ui
                        .getCore()
                        .getModel()
                        .setProperty("/cajaAVisualizar", data);

                      that
                        .getView()
                        .byId("titulo")
                        .setText(
                          label_nueva_caja +
                            " (" +
                            sap.ui.getCore().getModel().oData.cajaAVisualizar
                              .OD8UMpIntSet.results.length +
                            ")",
                        );

                      that
                        .getView()
                        .byId("labelSAT_caja")
                        .setText(
                          sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump,
                        );
                      that
                        .getView()
                        .byId("labelSAT_entrega")
                        .setText(
                          sap.ui.getCore().getModel().oData.cajaAVisualizar
                            .Entrega,
                        );
                      that
                        .getView()
                        .byId("labelSAT_pedido")
                        .setText(
                          sap.ui.getCore().getModel().oData.cajaAVisualizar
                            .Pedido,
                        );

                      var array = sap.ui
                        .getCore()
                        .getModel()
                        .oData.cajaAVisualizar.Dimension.split("x");

                      if (array[0] !== "") {
                        that
                          .getView()
                          .byId("labelSAT_dimension")
                          .setText(
                            parseFloat(array[0])
                              .toString()
                              .concat("x")
                              .concat(parseFloat(array[1]).toString())
                              .concat("x")
                              .concat(parseFloat(array[2]).toString()),
                          );
                      } else {
                        that
                          .getView()
                          .byId("labelSAT_dimension")
                          .setText(
                            sap.ui.getCore().getModel().oData.cajaAVisualizar
                              .Dimension,
                          );
                      }

                      //that.getView().byId("labelSAT_dimension").setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Dimension);
                      that
                        .getView()
                        .byId("labelSAT_transporte")
                        .setText(
                          sap.ui.getCore().getModel().oData.cajaAVisualizar
                            .Transporte,
                        );
                      that
                        .getView()
                        .byId("labelSAT_ubicacion")
                        .setText(
                          sap.ui.getCore().getModel().oData.cajaAVisualizar
                            .Ubicacion,
                        );
                      that
                        .getView()
                        .byId("labelSAT_destino")
                        .setText(
                          sap.ui.getCore().getModel().oData.cajaAVisualizar
                            .Destino,
                        );

                      var peso = 0;

                      var pesoGuardar = "";

                      var numComponentes = sap.ui.getCore().getModel().oData
                        .cajaAVisualizar.OD8UMpIntSet.results.length;

                      for (var i = 0; i < numComponentes; i++) {
                        // 	if(cantActual%1 ===0){
                        // 			   cantActual = parseInt(cantActual);
                        // 	}
                        // peso = oVerCajaSAT.OD8UMpIntSet.results[i].Peso.substr(0,oVerCajaSAT.OD8UMpIntSet.results[i].Peso.indexOf("."));

                        sap.ui
                          .getCore()
                          .getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[
                          i
                        ].PesoDos = parseFloat(
                          sap.ui.getCore().getModel().oData.cajaAVisualizar
                            .OD8UMpIntSet.results[i].Peso,
                        );

                        peso = sap.ui
                          .getCore()
                          .getModel()
                          .oData.cajaAVisualizar.OD8UMpIntSet.results[
                            i
                          ].PesoDos.toString();

                        pesoGuardar = peso.replace(".", ",");

                        sap.ui
                          .getCore()
                          .getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[
                          i
                        ].PesoDos = pesoGuardar;
                      }

                      that
                        .getView()
                        .byId("listItem_SAT")
                        .setModel(sap.ui.getCore().getModel());
                      that
                        .getView()
                        .byId("labelSAT_consecCaja")
                        .setText(
                          sap.ui.getCore().getModel().oData.cajaAVisualizar
                            .ConsecCaja,
                        );
                      sap.ui
                        .getCore()
                        .getModel()
                        .setProperty("/busyIndicatorVisible", false);
                    } else {
                      sap.m.MessageToast.show(list_box_empty);
                      sap.ui
                        .getCore()
                        .getModel()
                        .setProperty("/busyIndicatorVisible", false);
                    }
                  },
                  function (err) {
                    //Error Callback:
                    sap.ui
                      .getCore()
                      .getModel()
                      .setProperty("/busyIndicatorVisible", false);
                  },
                );
              },
              function (err) {
                //Error Callback:
                sap.ui
                  .getCore()
                  .getModel()
                  .setProperty("/busyIndicatorVisible", false);
              },
            );
          })
          .catch((err) => {
            console.log("error ", err);
            sap.m.MessageToast.show(errorServer);
            sap.ui
              .getCore()
              .getModel()
              .setProperty("/busyIndicatorVisible", false);
          });
        //FIN LLAMADA ODATA
      },

      timeout: function (ms, promise) {
        return new Promise(function (resolve, reject) {
          setTimeout(function () {
            reject(new Error("timeout"));
          }, ms);
          promise.then(resolve, reject);
        });
      },

      checkError: function (codError) {
        var oResourceBundle = this.getOwnerComponent()
          .getModel("i18n")
          .getResourceBundle();

        var errorServer = oResourceBundle.getText("error_connection_server");

        var list_box_user = oResourceBundle.getText("list_box_user");

        var images_confirm = oResourceBundle.getText("images_confirm");

        var stringMostrar = "";
        var header_xcsrf_token;
        var that = this;
        sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
        //INICIO LLAMADA ODATA
        var url = sap.ui.getCore().getModel().oData.Ip;

        this.timeout(5000, fetch(url))
          .then(function (response) {
            // process response
            //}).catch(function(error) {
            // might be a timeout error
            //})

            //this.comprobarConexion(url, 0, 1000).then( image => {
            console.log("Conexión con server SAP establecida.");

            OData.request(
              {
                requestUri:
                  sap.ui.getCore().getModel().oData.Ip +
                  "/sap/opu/odata/sap/ZCAUTILITIES_SRV/",
                method: "GET",
                user: sap.ui.getCore().getModel().oData.SapUser,
                password: sap.ui.getCore().getModel().oData.SapPassword,
                headers: {
                  "X-Requested-With": "XMLHttpRequest",
                  "Content-Type": "application/xml; appication/json",
                  DataServiceVersion: "2.0",
                  "X-CSRF-Token": "Fetch",
                  "sap-client": sap.ui.getCore().getModel().oData.client,
                },
              },
              function (data, response) {
                header_xcsrf_token = response.headers["x-csrf-token"];

                var oHeaders = {
                  "x-csrf-token": header_xcsrf_token,
                  Accept: "application/json",
                };

                var request = {
                  headers: {
                    "X-Requested-With": "XMLHttpRequest",
                    Accept: "application/json",
                    "Content-Type": "application/json",
                    DataServiceVersion: "2.0",
                    "sap-language": sap.ui
                      .getCore()
                      .getConfiguration()
                      .getLanguage(),
                    "sap-client": sap.ui.getCore().getModel().oData.client,
                  },
                  requestUri:
                    sap.ui.getCore().getModel().oData.Ip +
                    "/sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber eq '" +
                    codError +
                    "'",
                  method: "GET",
                };
                OData.request(
                  request,
                  function (data, oEvent) {
                    //Success Callback
                    sap.ui
                      .getCore()
                      .getModel()
                      .setProperty("/busyIndicatorVisible", false);

                    var codError = data.results[0].LogNumber;
                    if (data.results[0] !== undefined) {
                      stringMostrar = data.results[0].Mensaje;
                    } else if (codError === "") {
                      stringMostrar = list_box_user;
                    }
                    var dialog = new Dialog({
                      title: images_confirm,
                      type: "Message",
                      content: new Text({
                        text: stringMostrar,
                      }),

                      endButton: new Button({
                        text: "Ok",
                        press: function () {
                          dialog.close();
                        },
                      }),
                      afterClose: function () {
                        dialog.destroy();
                      },
                    });
                    dialog.open();
                  },
                  function (err) {
                    //Error Callback:
                    sap.ui
                      .getCore()
                      .getModel()
                      .setProperty("/busyIndicatorVisible", false);
                  },
                );
              },
              function (err) {
                //Error Callback:
                sap.ui
                  .getCore()
                  .getModel()
                  .setProperty("/busyIndicatorVisible", false);
              },
            );
          })
          .catch((err) => {
            console.log("error ", err);

            sap.m.MessageToast.show(errorServer);
            sap.ui
              .getCore()
              .getModel()
              .setProperty("/busyIndicatorVisible", false);
          });
        //FIN LLAMADA ODATA
      },

      desembalarComponente: function (oEvent) {
        var oItem = oEvent.getSource(),
          oList = oItem.getParent();

        var oGlobalBusyDialog = new sap.m.BusyDialog();
        oGlobalBusyDialog.open();

        var oResourceBundle = this.getOwnerComponent()
          .getModel("i18n")
          .getResourceBundle();

        var errorServer = oResourceBundle.getText("error_connection_server");
        var box_empty = oResourceBundle.getText("list_box_user");
        var error_unpack_component = oResourceBundle.getText(
          "error_unpack_component",
        );
        var question_unpack_component = oResourceBundle.getText(
          "question_unpack_component",
        );
        var label_emptied_box = oResourceBundle.getText("label_emptied_box");
        var info_no_changes = oResourceBundle.getText("info_no_changes");
        var images_confirm = oResourceBundle.getText("images_confirm");
        var label_yes = oResourceBundle.getText("label_yes");
        var label_no = oResourceBundle.getText("label_no");

        var that = this;

        var umpInt = oEvent
          .getSource()
          .getProperty("description")
          .substr(9, 11);

        var caja = that.getView().byId("labelSAT_caja").getText();

        var entrega = that.getView().byId("labelSAT_entrega").getText();

        var userId = sap.ui.getCore().getModel().oData.UserId;

        // var caja = "";

        // //Creemos que no necesitamos socio para actualizar caja por el momento sólo se utiliza UserId

        // if (sap.ui.getCore().getModel().oData.CajaSeleccionada.CodigoQr === "" && sap.ui.getCore().getModel().oData.CajaSeleccionada.Entrega === "" && sap.ui.getCore().getModel().oData
        // 	.CajaSeleccionada.Ump === "") {
        // 	caja = sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump;
        // } else {

        // 	caja = sap.ui.getCore().getModel().oData.CajaSeleccionada.Ump;

        // }

        var dialog = new Dialog({
          title: images_confirm,
          type: "Message",
          content: new Text({
            text: question_unpack_component + " " + umpInt + "?",
          }),
          beginButton: new Button({
            text: label_yes,
            enabled: true,
            press: function () {
              // eliminar el componente en sap
              sap.ui
                .getCore()
                .getModel()
                .setProperty("/busyIndicatorVisible", true);
              //INICIO LLAMADA ODATA
              var url = sap.ui.getCore().getModel().oData.Ip;

              that
                .timeout(5000, fetch(url))
                .then(function (response) {
                  // process response
                  //}).catch(function(error) {
                  // might be a timeout error
                  //})

                  //this.comprobarConexion(url, 0, 1000).then( image => {
                  console.log("Conexión con server SAP establecida.");

                  OData.request(
                    {
                      requestUri:
                        sap.ui.getCore().getModel().oData.Ip +
                        "/sap/opu/odata/sap/ZQR003_SRV/OD5UnpackUMpSet",
                      method: "GET",
                      user: sap.ui.getCore().getModel().oData.SapUser,
                      password: sap.ui.getCore().getModel().oData.SapPassword,
                      headers: {
                        "X-Requested-With": "XMLHttpRequest",
                        "Content-Type": "application/xml; appication/json",
                        DataServiceVersion: "2.0",
                        "X-CSRF-Token": "Fetch",
                        "sap-client": sap.ui.getCore().getModel().oData.client,
                      },
                    },
                    function (data, response) {
                      var header_xcsrf_token = response.headers["x-csrf-token"];

                      var oHeaders = {
                        "x-csrf-token": header_xcsrf_token,
                        Accept: "application/json",
                      };

                      var request = {
                        headers: {
                          "X-Requested-With": "XMLHttpRequest",
                          Accept: "application/json",
                          "Content-Type": "application/json",
                          DataServiceVersion: "2.0",
                          "sap-client": sap.ui.getCore().getModel().oData
                            .client,
                        },
                        requestUri:
                          sap.ui.getCore().getModel().oData.Ip +
                          "/sap/opu/odata/sap/ZQR003_SRV/OD5UnpackUMpSet?$filter=Ump eq '" +
                          caja +
                          "' and UmpInterior eq '" +
                          umpInt +
                          "' &$format=json",
                        method: "GET",
                      };
                      OData.request(
                        request,
                        function (data, oEvent) {
                          //Success Callback
                          sap.ui
                            .getCore()
                            .getModel()
                            .setProperty("/busyIndicatorVisible", false);

                          var codError = data.results[0].Lognumber;
                          if (codError !== "") {
                            sap.m.MessageToast.show(error_unpack_component);
                            that.checkError(codError);
                            oGlobalBusyDialog.close();
                          } else {
                            sap.ui
                              .getCore()
                              .getModel()
                              .setProperty("/listaCajas", data.results);

                            //ahora hay que actualizar la caja en SAP
                            //that.recargarDatos();
                            //oList.removeItem(oItem);
                            if (
                              that.getView().byId("listItem_SAT").getItems()
                                .length === 1
                            ) {
                              sap.m.MessageToast.show(label_emptied_box);

                              if (sap.ui.getCore().getModel().oData.NuevaCaja) {
                                sap.ui
                                  .getCore()
                                  .getModel()
                                  .setProperty("/desembaladoEnCajaNueva", true);
                              }

                              that.getView().byId("button1").fireEvent("press");
                            } else {
                              that.llamarDetallesUmp(caja);
                            }
                            oGlobalBusyDialog.close();

                            //that.actualizarCaja(entrega, caja, umpInt, userId, oGlobalBusyDialog);
                          }
                        },
                        function (err) {
                          //Error Callback:
                          sap.ui
                            .getCore()
                            .getModel()
                            .setProperty("/busyIndicatorVisible", false);
                        },
                      );
                    },
                    function (err) {
                      //Error Callback:
                      sap.ui
                        .getCore()
                        .getModel()
                        .setProperty("/busyIndicatorVisible", false);
                    },
                  );
                })
                .catch((err) => {
                  console.log("error ", err);
                  sap.m.MessageToast.show(errorServer);
                  sap.ui
                    .getCore()
                    .getModel()
                    .setProperty("/busyIndicatorVisible", false);
                });
              //FIN LLAMADA ODATA

              dialog.close();
            },
          }),
          endButton: new Button({
            text: label_no,
            press: function () {
              sap.m.MessageToast.show(info_no_changes);
              oGlobalBusyDialog.close();
              dialog.close();
            },
          }),
          afterClose: function () {
            dialog.destroy();
          },
        });
        dialog.open();
      },

      comprobarVuelta: function (oEvent) {
        var oResourceBundle = this.getOwnerComponent()
          .getModel("i18n")
          .getResourceBundle();

        var question_leave_box_empty = oResourceBundle.getText(
          "question_leave_box_empty",
        );
        var images_confirm = oResourceBundle.getText("images_confirm");
        var label_yes = oResourceBundle.getText("label_yes");
        var label_no = oResourceBundle.getText("label_no");

        var that = this;

        if (sap.ui.getCore().getModel().oData.DesdeLista) {
          this.getView().byId("buttonVueltaLista").fireEvent("press");
        } else if (sap.ui.getCore().getModel().oData.desembaladoEnCajaNueva) {
          this.getView().byId("buttonVueltaMenuPrincipal").fireEvent("press");
        } else {
          //Aquí hay que meter un diálogo: ¿Seguro que desea violver y dejar la caja abierta?
          var dialog = new Dialog({
            title: images_confirm,
            type: "Message",
            content: new Text({
              text: "¿" + question_leave_box_empty + "?",
            }),

            beginButton: new Button({
              text: label_yes,
              enabled: true,
              press: function () {
                that
                  .getView()
                  .byId("buttonVueltaMenuPrincipal")
                  .fireEvent("press");
                dialog.close();
              },
            }),
            endButton: new Button({
              text: label_no,
              press: function () {
                dialog.close();
              },
            }),

            afterClose: function () {
              dialog.destroy();
            },
          });
          dialog.open();
        }
      },

      action: function (oEvent) {
        var that = this;
        var actionParameters = JSON.parse(
          oEvent.getSource().data("wiring").replace(/'/g, '"'),
        );
        var eventType = oEvent.getId();

        sap.ui.getCore().getModel().setProperty("/nuevaUmp", false);
        //sap.ui.getCore().getModel().setProperty("/NuevaCaja", false);
        sap.ui.getCore().getModel().setProperty("/volverA", "");

        if (oEvent !== undefined) {
          if (oEvent.mParameters.id.indexOf("buttonIrCierre") !== -1) {
            sap.ui.getCore().getModel().setProperty("/volverA", "nuevaSAT");

            var eventBus = sap.ui.getCore().getEventBus();
            eventBus.publish(
              "aCerrarCaja",
              "eventACerrarCaja",
              sap.ui.getCore().getModel(),
            );
          } else if (oEvent.mParameters.id.indexOf("buttonNuevaUmp") !== -1) {
            //propiedad booleana para saber si tengo que
            sap.ui.getCore().getModel().setProperty("/scanning", false);
            sap.ui.getCore().getModel().setProperty("/nuevaUmp", true);

            if (sap.ui.getCore().getModel().oData.NuevaCaja) {
              sap.ui
                .getCore()
                .getModel()
                .setProperty("/nuevoEnNuevaCaja", true);
            } else {
              sap.ui
                .getCore()
                .getModel()
                .setProperty("/nuevoEnNuevaCaja", false);
            }
            //sap.ui.getCore().getModel().setProperty("/NuevaCaja", true);
            sap.ui.getCore().getModel().setProperty("/volverA", "nuevaSAT");
            var eventBus = sap.ui.getCore().getEventBus();
            eventBus.publish(
              "pasoAUmpInterior",
              "eventoPasoAUmpInterior",
              sap.ui.getCore().getModel(),
            );
          } else if (
            oEvent.mParameters.id.indexOf("buttonVueltaLista") !== -1
          ) {
            //propiedad booleana para saber si tengo que
            sap.ui.getCore().getModel().setProperty("/listaCajas", undefined);
            sap.ui.getCore().getModel().setProperty("/volverA", "nuevaSAT");
            var eventBus = sap.ui.getCore().getEventBus();

            eventBus.publish(
              "canalListadoCajas",
              "navegarListaCajas",
              sap.ui.getCore().getModel(),
            );
          } else if (oEvent.mParameters.id.indexOf("button3") !== -1) {
            var eventBus = sap.ui.getCore().getEventBus();

            eventBus.publish(
              "aVerSATAbierta",
              "eventaVerSATAbierta",
              sap.ui.getCore().getModel(),
            );
          }
        }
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
            oParams[prop.name] = encodeURIComponent(
              JSON.stringify({
                value: oEvent
                  .getSource()
                  .getBindingContext(oNavigation.model)
                  .getProperty(prop.name),
                type: prop.type,
              }),
            );
          });
          if (Object.getOwnPropertyNames(oParams).length !== 0) {
            this.getOwnerComponent()
              .getRouter()
              .navTo(oNavigation.routeName, oParams);
          } else {
            this.getOwnerComponent().getRouter().navTo(oNavigation.routeName);
          }
        }
      },
    });
  },
);
