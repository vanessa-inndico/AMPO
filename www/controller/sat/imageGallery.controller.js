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
    var ListController = Controller.extend("SAT.controller.sat.imageGallery", {
      /**
       * Antes de cargar la vista se llama al metodo scan para que se incie el scaner.
       */
      onInit: function () {
        this.byId("button_camera").setEnabled(false);
        this.byId("button_delete_all_checked").setEnabled(false);
        this.byId("button_goBack").setEnabled(false);
        this.loadData();
        this.byId("panel").setModel(sap.ui.getCore().getModel());
      },
      /**
       *  En funcion del evento, esto es de que view venga, se llama a un metodo u a otro. Se ejecuta antes de renderizar la view actual
       */
      onBeforeRendering: function () {
        var eventBus = sap.ui.getCore().getEventBus();

        // 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
        eventBus.subscribe(
          "DetailChannelimageGallery",
          "NavigateEventimageGallery",
          this.loadData,
          this,
        );
      },
      /**
       *  Descarga las imagenes de sharepoint
       */
      loadData: function (evt) {
        console.log("[loadData] Inicio de carga");
        try {
          const coreModel = sap.ui.getCore().getModel();
          const cajaData = coreModel.oData.CajaCompleta;

          var ump = cajaData.UnidadManipulacion;
          var pedido = cajaData.Pedido;
          var comp = cajaData.Componentes;

          console.log("[loadData] ump:", ump);
          console.log("[loadData] pedido:", pedido);
          console.log("[loadData] componentes:", comp);

          let posiciones = [];
          if (comp?.results?.length > 0) {
            for (var i = 0; i < comp.results.length; i++) {
              posiciones.push(comp.results[i].Posicion);
            }
          }

          if (posiciones.length === 0 || posiciones[0] === "") {
            posiciones = posiciones.toString();
          }

          var kit = cajaData.Kit || "";
          var that = this;

          var diccionarioJSON = {
            ubicacion: { pedidoid: null, biblioteca: "QR" },
            metadatos: { QRID: ump.split(": ").pop(), QRPV: "", QRPos: "", QROrdenF: "", QRTipo: "SAT" }
          };

          var formData = new FormData();
          formData.append('diccionario', JSON.stringify(diccionarioJSON));
          var urlApiSharepoint = coreModel.oData.IpSharepoint + "/api/sharepoint/GetDoc";

          console.log("[loadData] Enviando request a:", urlApiSharepoint);
          console.log("[loadData] diccionario:", diccionarioJSON);

          coreModel.setProperty("/busyIndicatorVisible", true);

          fetch(urlApiSharepoint, {
            method: "POST",
            body: formData
          })
          .then(res => {
            if (!res.ok) {
              throw new Error("Fetch falló con status " + res.status + "Respuesta: " + res);
            }
            return res.json();
          })
          .then(response => {
            console.log("[loadData] Respuesta obtenida:", response);
            that.llenarModelo(response);
          })
          .catch(error => {
            console.error("[loadData] Error durante fetch/post:", error);
            sap.m.MessageToast.show("Error al cargar datos desde SharePoint.");
          })
          .finally(() => {
            coreModel.setProperty("/busyIndicatorVisible", false);
          });

        } catch (err) {
          console.error("[loadData] Error inesperado:", err);
          sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
        }
      },

      llenarModelo: function (response) {
        console.log("[llenarModelo] Iniciando con respuesta:", response);
        try {
          var numeroFotos = response?.length || 0;
          sap.ui.getCore().getModel().setProperty("/CajaCompleta/numImg", numeroFotos);

          if (!response || numeroFotos === 0) {
            console.log("[llenarModelo] No hay imágenes en la respuesta");
            var oModelEmpty = new JSONModel({ imagenes: [] });
            sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
            this.byId("list").setModel(oModelEmpty);
            ["button_camera", "button_delete_all_checked", "button_goBack"].forEach(id =>
              this.byId(id).setEnabled(true)
            );
            return;
          }

          var imagenesArray = response.map((foto) => ({
            description: foto.FileName.split(".")[0],
            imageUrl: "data:image/gif;base64," + foto.Content,
            imageId: foto.DocumentId,
            metadatos: foto.Metadatos,
            url: foto.Url
          }));

          imagenesArray.sort((a, b) => {
            var numA = a.description.match(/\d+$/);
            var numB = b.description.match(/\d+$/);
            return (numA ? parseInt(numA[0], 10) : 0) - (numB ? parseInt(numB[0], 10) : 0);
          });

          var oModel = new JSONModel({ imagenes: imagenesArray });
          this.byId("list").setModel(oModel);

          console.log("[llenarModelo] Imágenes cargadas en el modelo:", imagenesArray);
          sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
          ["button_camera", "button_delete_all_checked", "button_goBack"].forEach(id =>
            this.byId(id).setEnabled(true)
          );
        } catch (err) {
          console.error("[llenarModelo] Error al procesar imágenes:", err);
          sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
        }
      },
      /**
       *  Abre la camara standar del dispositivo
       */
      openCamera: function () {
        sap.ui.getCore().getModel().setProperty("/that", this);

        sap.ui
          .getCore()
          .getModel()
          .setProperty("/vistaDeLasFotos", this.getView().sId);

        var uploadPhoto = this.uploadPhoto;
        navigator.camera.getPicture(
          uploadPhoto,
          function (message) {
            alert("get picture failed");
          },
          {
            cameraDirection: 0,
            quality: 50,
            correctOrientation: true,
            destinationType: navigator.camera.DestinationType.FILE_URI,
            sourceType: navigator.camera.PictureSourceType.CAMERA,
          },
        );
      },
      /**
       *  Carga una imagen del dispositivo a sharepoint y descarga todas las imagenes de
       */
      uploadPhoto: function (imageURI) {
        console.log("[uploadPhoto] Inicio con imageURI:", imageURI);
        try {
          const model = sap.ui.getCore().getModel();
          model.setProperty("/busyIndicatorVisible", true);
          model.setProperty("/button_camera_enabled", false);

          console.log("[uploadPhoto] Seteado busy y botón deshabilitado");

          var options = new FileUploadOptions();
          options.headers = {
            Connection: "close",
            "X-API-KEY": "bddcebe2-0088-466c-8eb2-6aabde8627fd",
          };
          options.fileKey = "fichero";

          var oData = sap.ui.getCore().getModel().oData.CajaCompleta;
          var ump = oData.UnidadManipulacion;

          //23APP021: 20.03.2024. Recuperamos las adicionales para concatenar en options.params
          var pedido = oData.Pedido;
          var comp = oData.Componentes;

          console.log('UMP A GUARDAR: ', ump);

          let posiciones = [];
          for (var i = 0; i < comp.results.length; i++) {
            posiciones.push(comp.results[i].Posicion);
          }

          //Si los arreglos están vaciós enviamos ""
          if (posiciones.length === 0 || posiciones[0] === "") {
            let stPos = posiciones.toString();
            posiciones = stPos;
          }
          var kit = oData.Kit || "";
          var vistaDeLasFotos = model.oData.vistaDeLasFotos;
          var foto = "001";

          try {
            const lista = sap.ui.getCore().byId(vistaDeLasFotos + "--list");
            if (lista && lista.getItems().length > 0) {
              const items = lista.getItems();
              const sortedItems = items.map((item) => {
                const path = item.getBindingContextPath();
                const nombre = lista.getModel().getProperty(path);
                return { path, nombre };
              });
              const bindingNumber = sortedItems.at(-1).nombre.description.substr(12);
              foto = (parseInt(bindingNumber, 10) + 1).toString().padStart(3, "0");
            }
          } catch (e) {
            console.warn("[uploadPhoto] Error calculando número de foto:", e);
          }

          options.fileName = ump + "_" + foto + ".jpg";
          console.log('NOMBRE DE LA IMAGEN: ', options.fileName)
          options.mimeType = "image/jpg";
          options.params = {
            diccionario: JSON.stringify({
              ubicacion: { pedidoid: null, biblioteca: "QR" },
              metadatos: {
                QRID: ump, QRPV: pedido, QRPos: posiciones, QROp: "", QRSeriales: "",
                QRKit: kit, QROrdenF: "", QRTipo: "SAT"
              }
            })
          };

          model.setProperty("/metadatos", options.params.diccionario);
          model.setProperty("/fileName", options.fileName);
          model.setProperty("/path", imageURI);

          var thisDom = model.getProperty("/that");
          ["button_camera", "button_delete_all_checked", "button_goBack"].forEach(id =>
            thisDom.byId(id).setEnabled(false)
          );

          var urlFetch = model.oData.IpSharepoint;
          thisDom.timeout(
            model.getProperty("/timeOutSecsSharepoint"),
            fetch(urlFetch)
          ).then(function () {
            console.log("[uploadPhoto] Conexión a SharePoint OK, subiendo imagen");

            var ft = new FileTransfer();
            ft.upload(
              imageURI,
              encodeURI(urlFetch + "/api/sharepoint/PostDoc"),
              function win(r) {
                console.log("Subida exitosa. Código:", r.responseCode, "Respuesta:", r.response);
                // var ths = sap.ui.getCore().getModel().getProperty("/that");
                // model.setProperty("/busyIndicatorVisible", false);
                // var IDFoto = r.response.substr(r.response.indexOf("AMPO"));
                // ths.subirFotoSinHablarConShare(IDFoto);
                sap.ui
                .getCore()
                .getModel()
                .setProperty("/busyIndicatorVisible", false);
                var ths = sap.ui.getCore().getModel().getProperty("/that");

                var IDFoto = r.response.substr(
                  r.response.indexOf("AMPO"),
                  r.response.length - 2,
                );
                //cambios jaime para optimizar tiempo de subida
                ths.subirFotoSinHablarConShare(IDFoto);
                //ths.onInit();
              },
              function fail(evt) {
                console.error("Error al subir archivo:", evt.body);
                model.setProperty("/busyIndicatorVisible", false);
                const dialog = new sap.m.Dialog({
                  title: "ERROR",
                  type: "Message",
                  content: new sap.m.Text({ text: "Error al subir imagen?" }),
                  endButton: new sap.m.Button({
                    text: "OK",
                    press: function () {
                      dialog.close();
                      ["button_camera", "button_delete_all_checked", "button_goBack"].forEach(id =>
                        thisDom.byId(id).setEnabled(true)
                      );
                    }
                  }),
                  afterClose: function () {
                    dialog.destroy();
                    ["button_camera", "button_delete_all_checked", "button_goBack"].forEach(id =>
                      thisDom.byId(id).setEnabled(true)
                    );
                  }
                });
                dialog.open();
              },
              options
            );
          }).catch((err) => {
            console.error("[uploadPhoto] Error en conexión a SharePoint:", err);
            sap.m.MessageToast.show("Error al conectar con SharePoint");
            model.setProperty("/busyIndicatorVisible", false);
            ["button_camera", "button_delete_all_checked", "button_goBack"].forEach(id =>
              thisDom.byId(id).setEnabled(true)
            );
          });
        } catch (err) {
          console.error("[uploadPhoto] Error inesperado:", err);
          sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
        }
      },

      timeout: function (ms, promise) {
        console.log("[timeout] Iniciando timeout de", ms, "ms");
        return new Promise(function (resolve, reject) {
          setTimeout(() => reject(new Error("timeout")), ms);
          promise.then(resolve, reject);
        });
      },

      subirFotoSinHablarConShare: function (idFoto) {
        try {
          console.log("[subirFotoSinHablarConShare] Iniciando con IDFoto:", idFoto);
          var oModel = this.byId("list").getModel();
          this.getView().byId("list").setModel(null);

          var url = sap.ui.getCore().getModel().getProperty("/path");
          this.getFileContentAsBase64(url, (base64Image) => {
            console.log("[subirFotoSinHablarConShare] Imagen base64 generada");
            var metadatos = sap.ui.getCore().getModel().getProperty("/metadatos");
            var fileName = sap.ui.getCore().getModel().getProperty("/fileName");
            var path = sap.ui.getCore().getModel().getProperty("/path");

            var nuevaFoto = {
              description: fileName,
              imageUrl: base64Image,
              imageId: idFoto,
              metadatos: metadatos,
              url: path,
            };

            var oData = oModel.oData;
            if (!oData.imagenes) oData.imagenes = [];
            oData.imagenes.push(nuevaFoto);
            this.byId("list").setModel(oModel);

            var numeroFotos = sap.ui.getCore().getModel().getProperty("/Componente/checkImage") || 0;
            sap.ui.getCore().getModel().setProperty("/Componente/checkImage", numeroFotos + 1);
            sap.ui.getCore().getModel().setProperty("/button_camera_enabled", true);

            ["button_camera", "button_delete_all_checked", "button_goBack"].forEach(id =>
              this.byId(id).setEnabled(true)
            );
          });
        } catch (e) {
          console.error("[subirFotoSinHablarConShare] Error:", e);
        }
      },

      getFileContentAsBase64: function (path, callback) {
        console.log("[getFileContentAsBase64] Obteniendo archivo de:", path);
        window.resolveLocalFileSystemURL(path,
          function gotFile(fileEntry) {
            fileEntry.file(function (file) {
              var reader = new FileReader();
              reader.onloadend = function () {
                console.log("[getFileContentAsBase64] Lectura completada");
                callback(this.result);
              };
              reader.readAsDataURL(file);
            });
          },
          function fail(e) {
            console.error("[getFileContentAsBase64] No se encontró el archivo:", e);
          }
        );
      },
      handlePress: function (evt) {
        var sSrc = evt.getSource().getTarget();
        var oDialog = new sap.m.Dialog({
          content: new sap.m.Image({
            src: sSrc,
          }),
          beginButton: new sap.m.Button({
            text: "Close",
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
        var strTitle = oResourceBundle.getText(
          "sat_imagegalery_popup_imgBorrar_title",
        );
        var strText = oResourceBundle.getText(
          "sat_Datos_ImageGalleryComponente_popUp_text",
        );
        var siText = oResourceBundle.getText("sat_imageGallery_siText");
        var dialog = new Dialog({
          title: strTitle,
          type: "Message",
          content: new Text({
            text: strText,
          }),
          beginButton: new Button({
            text: siText,
            press: function () {
              var arrayContexts = that
                .getView()
                .byId("list")
                .getSelectedContexts();

              var numeroABorrar = arrayContexts.length;

              //Variable para saber cuantas imágenes tengo que borrar:
              sap.ui
                .getCore()
                .getModel()
                .setProperty("/numeroABorrar", numeroABorrar);
              var toBorrar = [];

              //bucle para guardar en el modelo los datos de las imagenes a borrar.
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
              //jon_19feb
              var numImg = sap.ui
                .getCore()
                .getModel()
                .getProperty("/CajaCompleta/numImg");
              numImg -= numeroABorrar;
              sap.ui
                .getCore()
                .getModel()
                .setProperty("/CajaCompleta/numImg", numImg);
              dialog.close();
            },
          }),
          endButton: new Button({
            text: "No",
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
        var that = this;
        sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
        var boolOneTime = false;
        var numeroABorrar = sap.ui
          .getCore()
          .getModel()
          .getProperty("/numeroABorrar");

        var urlFetch = sap.ui.getCore().getModel().oData.IpSharepoint;
        this.timeout(
          sap.ui.getCore().getModel().getProperty("/timeOutSecsSharepoint"),
          fetch(urlFetch),
        )
          .then(function (response) {
            // sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
            //bucle para guardar en el modelo los datos de las imagenes a borrar.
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
                .catch((error) => console.error("Error:", error))
                .then(
                  (response) =>
                    (boolOneTime = that.actualizarVista(toBorrar, boolOneTime)),
                );
            }
          })
          .catch((err) => {
            console.log("error get imagen: ", err);
              var oResourceBundle = that
                .getOwnerComponent()
                .getModel("i18n")
                .getResourceBundle();
              var titleStr = oResourceBundle.getText(
                "sharepointErrorConection",
              );
              const message = titleStr +` ${err}`
              sap.m.MessageToast.show(message);
              sap.ui
                .getCore()
                .getModel()
                .setProperty("/busyIndicatorVisible", false);
              that.byId("button_goBack").setEnabled(true);
          });
      },
      goBack: function (oEvent) {
        var that = this;
        var urlFetch =
          sap.ui.getCore().getModel().getProperty("/Ip") +
          "/sap/opu/odata/sap/ZCAUTILITIES_SRV";
        this.timeout(
          sap.ui.getCore().getModel().getProperty("/timeOutSecs"),
          fetch(urlFetch),
        )
          .then(function (response) {
            that.byId("button_goBack_triki").fireEvent("press");
          })
          .catch((err) => {
            console.log("error");
            // var oResourceBundle = that
            //   .getOwnerComponent()
            //   .getModel("i18n")
            //   .getResourceBundle();
            // var titleStr = oResourceBundle.getText("sharepointErrorConection");
            // sap.m.MessageToast.show(titleStr);
            const message = 'Error: ' + err
            sap.m.MessageToast.show(message);
            sap.ui
              .getCore()
              .getModel()
              .setProperty("/busyIndicatorVisible", false);
          });
      },
      actualizarVista: function (toBorrar, boolOneTime) {
        // sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
        if (!boolOneTime) {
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
        }
        return true;
      },
      /**
       *@memberOf SAT.controller.imageGallery
       */
      action: function (oEvent) {
        var that = this;
        that.byId("button_camera").setEnabled(false);
        that.byId("button_delete_all_checked").setEnabled(false);
        that.byId("button_goBack").setEnabled(false);
        var eventBus = sap.ui.getCore().getEventBus();
        //eventBus.publish("MainDetailChannelModificarDatosCaja", "onNavigateEventModificarDatosCaja", sap.ui.getCore().getModel());
        var selectedButton = oEvent.mParameters.id.substring(
          oEvent.mParameters.id.lastIndexOf("--button") + 2,
          oEvent.mParameters.id.length,
        );
        if (selectedButton === "button_goBack_triki") {
          //eventBus.publish("MainDetailChannelInformacionCaja", "onNavigateEventInformacionCaja", sap.ui.getCore().getModel());
          eventBus.publish(
            "MainDetailChannelNuevaCaja",
            "onNavigateEventNuevaCaja",
            sap.ui.getCore().getModel(),
          );
        }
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
    });
    return ListController;
  },
);