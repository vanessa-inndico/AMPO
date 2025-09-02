sap.ui.define(
  [
    "jquery.sap.global",
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/Button",
    "sap/m/Dialog",
    "sap/m/Text",
    "sap/m/Input",
    "sap/m/Label",
    "sap/m/MessageToast",
    "sap/m/TextArea",
  ],
  function (
    jQuery,
    Controller,
    JSONModel,
    Button,
    Dialog,
    Text,
    Input,
    Label,
    MessageToast,
    TextArea,
  ) {
    "use strict";
    var ListController = Controller.extend(
      "SAT.controller.produccion.imageGalleryProd",
      {
        onBeforeRendering: function () {
          var eventBus = sap.ui.getCore().getEventBus();

          eventBus.subscribe(
            "aVerImagenes",
            "eventaVerImagenes",
            this.onDataReceived,
            this,
          );
          this.onDataReceived(
            "aVerImagenes",
            "eventaVerImagenes",
            sap.ui.getCore().getModel("operacion"),
          );
        },

        onDataReceived: function () {
          this.onInit();
        },

        onInit: function (evt) {
          this.byId("panel").setModel(sap.ui.getCore().getModel());

          var that = this;

          var orden = sap.ui.getCore().getModel("operacion").oData.Qr;

          orden = orden.replace("/", "");
          orden = orden.replace("/", "");

          var pedido = sap.ui.getCore().getModel("operacion").oData.pedido;
          var posicion = sap.ui.getCore().getModel("operacion").oData.posicion;
          var operacion = sap.ui.getCore().getModel("operacion")
            .oData.operacionEnCurso;
          var ordenFab = sap.ui.getCore().getModel("operacion").oData.NumOrden;

          var formData = new FormData();

          //23APP021: 11.07.2024. Ajustar también desde el envío de la info
          var diccionarioJSON = {
            ubicacion: {
              pedidoid: null,
              biblioteca: "QR",
            },
            metadatos: {
              QRID: orden,
              QRPV: pedido,
              QRPos: posicion,
              QROp: operacion,
              QRSeriales: orden,
              QRKit: "",
              QROrdenF: ordenFab,
              QRTipo: "Produccion",
            },
          };

          formData.append("diccionario", JSON.stringify(diccionarioJSON));

          var urlApiSharepoint =
            sap.ui.getCore().getModel().oData.IpSharepoint +
            "/api/sharepoint/GetDocQR"; //23APP021: Reemplazamos el método GetDoc por el nuevo GetDocQR

          var callback;
          sap.ui
            .getCore()
            .getModel()
            .setProperty("/busyIndicatorVisible", true);

          var url = sap.ui.getCore().getModel().oData.IpSharepoint;
          this.timeout(5000, fetch(url))
            .then(function (response) {
              console.log("Conexión con server SAP establecida.");

              fetch(urlApiSharepoint, {
                method: "POST",
                headers: {
                  "X-API-KEY": "bddcebe2-0088-466c-8eb2-6aabde8627fd",
                },
                body: formData,
              })
                .then((res) => res.json())
                .catch((error) => console.error("Error:", error))
                .then((response) => that.llenarModelo(response));
            })
            .catch((err) => {
              console.log("error");
              sap.m.MessageToast.show(
                "ERROR de conexión con el servidor Sharepoint, prueba cuando puedas acceder.",
              );
              sap.ui
                .getCore()
                .getModel()
                .setProperty("/busyIndicatorVisible", false);
            });
        },

        llenarModelo: function (response) {
          var numeroFotos = response.length;

          if (numeroFotos > 0) {
            var oData = {
              imagenes: [
                {
                  description: response[0].FileName.split(".")[0],
                  imageUrl: "data:image/gif;base64," + response[0].Content,
                  imageId: response[0].DocumentId,
                  metadatos: response[0].Metadatos,
                  url: response[0].Url,
                },
              ],
            };
          }

          for (var i = 1; i < numeroFotos; i++) {
            var nuevaFoto = {
              description: response[i].FileName.split(".")[0],
              imageUrl: "data:image/gif;base64," + response[i].Content,
              imageId: response[i].DocumentId,
              metadatos: response[i].Metadatos,
              url: response[i].Url,
            };

            oData.imagenes.push(nuevaFoto);
          }

          var oModel = new JSONModel(oData);

          this.byId("list").setModel(oModel);

          sap.ui
            .getCore()
            .getModel()
            .setProperty("/busyIndicatorVisible", false);
        },

        timeout: function (ms, promise) {
          return new Promise(function (resolve, reject) {
            setTimeout(function () {
              reject(new Error("timeout"));
            }, ms);
            promise.then(resolve, reject);
          });
        },

        openCamera: function () {
          sap.ui.getCore().getModel().setProperty("/that", this);

          sap.ui
            .getCore()
            .getModel()
            .setProperty("/vistaDeLasFotos", this.getView().sId);

          var uploadPhoto = this.uploadPhoto;

          sap.ui.getCore().getModel().setProperty("/this", this);

          navigator.camera.getPicture(
            uploadPhoto,
            function (message) {
              alert("get picture failed");
            },
            {
              quality: 50,
              destinationType: navigator.camera.DestinationType.FILE_URI,
              sourceType: navigator.camera.PictureSourceType.CAMERA,
              cameraDirection: 0,
              correctOrientation: true,
            },
          );
        },

        uploadPhoto: function (imageURI) {
          var oResourceBundle = sap.ui
            .getCore()
            .getModel()
            .getProperty("/this")
            .getOwnerComponent()
            .getModel("i18n")
            .getResourceBundle();

          var error_conexion_sharepoint_upload = oResourceBundle.getText(
            "error_conexion_sharepoint_upload",
          );
          var error_connection_server_sharepoint = oResourceBundle.getText(
            "error_connection_server_sharepoint",
          );

          sap.ui
            .getCore()
            .getModel()
            .setProperty("/busyIndicatorVisible", true);

          var options = new FileUploadOptions();
          options.headers = {
            Connection: "close",
            "X-API-KEY": "bddcebe2-0088-466c-8eb2-6aabde8627fd",
          };
          var options = new FileUploadOptions();
          options.fileKey = "fichero";

          var vistaDeLasFotos = sap.ui.getCore().getModel()
            .oData.vistaDeLasFotos;

          var orden = sap.ui.getCore().getModel("operacion").oData.Qr;

          orden = orden.replace("/", "");
          orden = orden.replace("/", "");

          var operacion = sap.ui.getCore().getModel("operacion")
            .oData.operacionEnCurso;

          //23APP021: 20.03.2024. Recuperamos las adicionales para concatenar en options.params
          var pedido = sap.ui.getCore().getModel("operacion").oData.pedido;
          var posicion = sap.ui.getCore().getModel("operacion").oData.posicion;
          var ordenFab = sap.ui.getCore().getModel("operacion").oData.NumOrden;

          var foto = "";

          if (
            sap.ui
              .getCore()
              .byId(vistaDeLasFotos + "--list")
              .getItems().length > 0
          ) {
            // foto = parseFloat( sap.ui.getCore().byId( vistaDeLasFotos + "--list").getModel().getProperty(sap.ui.getCore().byId(vistaDeLasFotos + "--list").
            // 	getItems()[sap.ui.getCore().byId(vistaDeLasFotos + "--list").getItems().length - 1].getBindingContextPath()).description.substr(23,1)) + 1 ;
            // 	foto = 1 + sap.ui.getCore().byId( vistaDeLasFotos + "--list").getModel().oData.imagenes.length
            foto =
              parseInt(
                sap.ui
                  .getCore()
                  .byId(vistaDeLasFotos + "--list")
                  .getModel()
                  .getProperty(
                    sap.ui
                      .getCore()
                      .byId(vistaDeLasFotos + "--list")
                      .getItems()
                      [
                        sap.ui
                          .getCore()
                          .byId(vistaDeLasFotos + "--list")
                          .getItems().length - 1
                      ].getBindingContextPath(),
                  )
                  .description.replace(".jpg", "")
                  .slice(-1),
              ) + 1;
          } else {
            foto = "001";
          }

          //23APP021: 20.03.2024. Reemplazamos esta línea, por info con ceros a la izq
          //options.fileName = orden + "_" + operacion + "_00" + foto  + ".jpg";
          var conCeros = foto.toString().padStart(3, "0");
          options.fileName = orden + "_" + operacion + "_" + conCeros + ".jpg";

          //23APP021: 20.03.2024. Llenamos Params con la info adicional de la imagen.
          //Enviamos en línea 220
          // options.params = { value : JSON.stringify ( { pedido    : pedido,
          // 					         				  item      : posicion,
          // 						     				  operacion : operacion,
          // 						     				  noSerie   : orden } ) } ;

          options.mimeType = "image/jpg";

          //23APP021: 11.06.2024. Unificar los nombres de los parámetros enviados. Reemplazamos QRNoSeria por QRSeriales
          var diccionarioJSON = {
            ubicacion: {
              pedidoid: null,
              biblioteca: "QR",
            },
            metadatos: {
              QRID: orden,
              QRPV: pedido,
              QRPos: posicion,
              QROp: operacion,
              QRSeriales: orden,
              QRKit: "",
              QROrdenF: ordenFab,
              QRTipo: "Produccion",
            },
          };
          var params = new Object();

          params.diccionario = JSON.stringify(diccionarioJSON);

          options.params = params;

          sap.ui
            .getCore()
            .getModel()
            .setProperty(
              "/metadatos",
              JSON.stringify(diccionarioJSON.metadatos),
            );
          sap.ui
            .getCore()
            .getModel()
            .setProperty("/fileName", options.fileName);
          sap.ui.getCore().getModel().setProperty("/path", imageURI);

          var thisDom = sap.ui.getCore().getModel().getProperty("/this");

          var urlFetch = sap.ui.getCore().getModel().oData.IpSharepoint;
          thisDom
            .timeout(5000, fetch(urlFetch))
            .then(function (response) {
              var ft = new FileTransfer();
              ft.upload(
                imageURI,
                encodeURI(
                  sap.ui.getCore().getModel().oData.IpSharepoint +
                    "/api/sharepoint/PostDoc",
                ),
                win,
                fail,
                options,
              );

              function fail(evt) {
                console.log(evt.body);
                sap.ui
                  .getCore()
                  .getModel()
                  .setProperty("/busyIndicatorVisible", false);
                var dialog = new Dialog({
                  title: "ERROR",
                  type: "Message",
                  content: new Text({
                    text: "\xBF" + error_conexion_sharepoint_upload,
                  }),

                  endButton: new Button({
                    text: "NO",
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
              function win(r) {
                console.log("Code = " + r.responseCode);
                console.log("Response = " + r.response);
                console.log("Sent = " + r.bytesSent);
                var ths = sap.ui.getCore().getModel().getProperty("/that");
                sap.ui
                  .getCore()
                  .getModel()
                  .setProperty("/busyIndicatorVisible", false);

                var IDFoto = r.response.substr(
                  r.response.indexOf("AMPO"),
                  r.response.length - 2,
                );

                ths.subirFotoSinHablarConShare(IDFoto);
              }
            })
            .catch((err) => {
              console.log("error");
              sap.m.MessageToast.show(error_connection_server_sharepoint);
              sap.ui
                .getCore()
                .getModel()
                .setProperty("/busyIndicatorVisible", false);
            });
        },

        subirFotoSinHablarConShare: function (idFoto) {
          var oModel = this.byId("list").getModel(oModel);
          this.getView().byId("list").setModel(null);
          var that = this;

          var oData = oModel.oData;

          var url = sap.ui.getCore().getModel().getProperty("/path");

          that.getFileContentAsBase64(url, function (base64Image) {
            console.log(base64Image);
            var metadatos = sap.ui
              .getCore()
              .getModel()
              .getProperty("/metadatos");
            var fileName = sap.ui.getCore().getModel().getProperty("/fileName");
            var path = sap.ui.getCore().getModel().getProperty("/path");
            var imageUrl = base64Image;

            var nuevaFoto = {
              description: fileName,
              imageUrl: imageUrl,
              imageId: idFoto,
              metadatos: metadatos,
              url: path,
            };

            if (oData.imagenes !== undefined) {
              oData.imagenes.push(nuevaFoto);
            } else {
              oData = {
                imagenes: [
                  {
                    description: fileName,
                    imageUrl: imageUrl,
                    imageId: idFoto,
                    metadatos: metadatos,
                    url: path,
                  },
                ],
              };
            }
            oModel.oData = oData;
            that.byId("list").setModel(oModel);
            // Then you'll be able to handle the myimage.png file as base64
          });
        },

        getFileContentAsBase64: function (path, callback) {
          window.resolveLocalFileSystemURL(path, gotFile, fail);

          function fail(e) {
            alert("Cannot found requested file");
          }

          function gotFile(fileEntry) {
            fileEntry.file(function (file) {
              var reader = new FileReader();
              reader.onloadend = function (e) {
                var content = this.result;
                callback(content);
              };

              reader.readAsDataURL(file);
            });
          }
        },

        handlePress: function (evt) {
          var oResourceBundle = this.getOwnerComponent()
            .getModel("i18n")
            .getResourceBundle();

          var label_close = oResourceBundle.getText("label_close");

          var sSrc = evt.getSource().getTarget();
          var oDialog = new sap.m.Dialog({
            content: new sap.m.Image({
              src: sSrc,
            }),
            beginButton: new sap.m.Button({
              text: label_close,
              press: function () {
                oDialog.close();
              },
            }),
            afterClose: function () {
              oDialog.destroy();
            },
          });
          oDialog.open();
        },

        popUpDeleteImg: function (oEvent) {
          var that = this;

          var oResourceBundle = this.getOwnerComponent()
            .getModel("i18n")
            .getResourceBundle();

          var question_delete_images = oResourceBundle.getText(
            "question_delete_images",
          );
          var images_confirm = oResourceBundle.getText("images_confirm");
          var label_yes = oResourceBundle.getText("label_yes");
          var label_no = oResourceBundle.getText("label_no");

          var dialog = new Dialog({
            title: images_confirm,
            type: "Message",
            content: new Text({
              text: "\xBF" + question_delete_images + "?",
            }),
            beginButton: new Button({
              text: label_yes,
              press: function () {
                var arrayContexts = that
                  .getView()
                  .byId("list")
                  .getSelectedContexts();

                var numeroABorrar = arrayContexts.length;

                sap.ui
                  .getCore()
                  .getModel()
                  .setProperty("/numeroABorrar", numeroABorrar);
                var toBorrar = [];

                for (var i = 0; i < numeroABorrar; i++) {
                  sap.ui
                    .getCore()
                    .getModel()
                    .setProperty(
                      "/borrar" + i,
                      that
                        .getView()
                        .byId("list")
                        .getModel()
                        .getProperty(arrayContexts[i].sPath).imageId,
                    );

                  toBorrar.push(
                    arrayContexts[i].sPath.substr(10, /imagenes/.length),
                  );

                  if (i === numeroABorrar - 1) {
                    that.borrarImagenesSeleccionadas(toBorrar);
                  }
                }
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
        },

        borrarImagenesSeleccionadas: function (toBorrar) {
          var oResourceBundle = this.getOwnerComponent()
            .getModel("i18n")
            .getResourceBundle();

          var errorServer = oResourceBundle.getText(
            "error_connection_server_sharepoint",
          );

          var that = this;
          sap.ui
            .getCore()
            .getModel()
            .setProperty("/busyIndicatorVisible", true);
          sap.ui.getCore().getModel().setProperty("/boolOneTime", true);
          var numeroABorrar = sap.ui
            .getCore()
            .getModel()
            .getProperty("/numeroABorrar");

          var urlFetch = sap.ui.getCore().getModel().oData.IpSharepoint;
          this.timeout(5000, fetch(urlFetch))
            .then(function (response) {
              for (var i = 0; i < numeroABorrar; i++) {
                var url =
                  sap.ui.getCore().getModel().oData.IpSharepoint +
                  "/api/sharepoint/DelDoc?sDocumentoId=" +
                  sap.ui
                    .getCore()
                    .getModel()
                    .getProperty("/borrar" + i);

                fetch(url, {
                  method: "DELETE",
                  headers: {
                    "X-API-KEY": "bddcebe2-0088-466c-8eb2-6aabde8627fd",
                  },
                })
                  .then((res) => res.json())
                  .catch((error) => that.rechazarBorradoImagenes(that))
                  .then((response) =>
                    that.actualizarVista(
                      toBorrar,
                      sap.ui.getCore().getModel().getProperty("/boolOneTime"),
                    ),
                  );
              }
            })
            .catch((err) => {
              console.log("error");
              sap.m.MessageToast.show(errorServer);
              sap.ui
                .getCore()
                .getModel()
                .setProperty("/busyIndicatorVisible", false);
            });
        },

        rechazarBorradoImagenes: function (that) {
          var oResourceBundle = that
            .getOwnerComponent()
            .getModel("i18n")
            .getResourceBundle();

          var text = oResourceBundle.getText("error_images_not_deleted");
          sap.m.MessageToast.show(text);
        },

        actualizarVista: function (toBorrar, boolOneTime) {
          // sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
          if (sap.ui.getCore().getModel().getProperty("/boolOneTime")) {
            var model = this.getView().byId("list").getModel();
            var iterations = toBorrar.length;
            // voy de atras a adelante porque al eliminar de un array un elemnto su size cambia y si elimino primero el "1" el "3" pasa a ser el "2"... si empiezo por el final esto mo pasa
            for (var i = iterations; i > 0; i--) {
              this.getView()
                .byId("list")
                .getModel()
                .oData.imagenes.splice(toBorrar[i - 1], 1);
            }
            this.getView().byId("list").setModel(null);
            sap.ui
              .getCore()
              .getModel()
              .setProperty("/busyIndicatorVisible", false);
            this.getView().byId("list").setModel(model);
            sap.ui.getCore().getModel().setProperty("/boolOneTime", false);
          }
          return true;
        },

        action: function (oEvent) {
          var that = this;
          var actionParameters = JSON.parse(
            oEvent.getSource().data("wiring").replace(/'/g, '"'),
          );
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
      },
    );
    return ListController;
  },
);
