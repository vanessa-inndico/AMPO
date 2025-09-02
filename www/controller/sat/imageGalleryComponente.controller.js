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
    //para volver a Datos_Componente
    var ListController = Controller.extend(
      "SAT.controller.sat.imageGalleryComponente",
      {
        onInit: function () {
          this.byId("button_camera").setEnabled(false);
          this.byId("button_delete_all_checked").setEnabled(false);
          this.byId("button0_goBack").setEnabled(false);
          this.byId("panel").setModel(sap.ui.getCore().getModel());
          this.byId("button_camera").setModel(sap.ui.getCore().getModel());
          sap.ui
            .getCore()
            .getModel()
            .setProperty("/button_camera_enabled", false);
            console.log('ENTRA A IMAGE GALLERY COMPONENTE');
          this.loadData();
        },
        onBeforeRendering: function () {
          var eventBus = sap.ui.getCore().getEventBus();

          // 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
          eventBus.subscribe(
            "DetailChannelimageGalleryComponente",
            "NavigateEventimageGalleryComponente",
            this.loadData,
            this,
          );
          eventBus.subscribe(
            "DetailChannelimageGalleryComponenteB",
            "NavigateEventimageGalleryComponenteB",
            this.loadDataB,
            this,
          );
        },
        loadDataB: function (evt) {
          var backToDatosComponente = true;

          sap.ui
            .getCore()
            .getModel()
            .setProperty("/backToDatosComponente", true);
          sap.ui
            .getCore()
            .getModel()
            .setProperty("/button_camera_enabled", false);

          this.loadData();
        },
        loadData: function (evt) {
          // this.byId("panel").setModel(sap.ui.getCore().getModel());
          // sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
          //API de Sharepoint. La persona de contacto para todos estos temas es
          //Borja Pérez Irgezabal de LKS. Borja Perez-Irezabal <bperez-irezabal@lksnext.com>

          //lo primero es crear en un JSON el diccionario que vamos a enviar a la api, para luego meterlo como Body de la request

          console.log("[loadData] Inicio");
          try {
            const model = sap.ui.getCore().getModel();
            const oData = model.oData.ComponenteSeleccioando;
            const ump = oData.ComponenteSeleccioandoCodigoQr;

            var formData = new FormData();
            var that = this;

          //23APP021: 04.09.2024. Recuperamos las adicionales para concatenar en options.params
          const pedido = oData.DocPedido;
          const comp = oData.ComponenteSeleccioandoPosiciones;
          const posInd = oData.ComponenteSeleccioandoPosicionesInd;
          //05.09.2024. imageGalleryController se llama desde recepción de componentes y desde listado de cajas
          //desde recepción de componentes, la info viene en posInd, desde listado de cajas, la info viene en posex
          const posex = oData.PosPedido;
          const fromComp = model.oData.backToDatosComponente;
          const fromList = model.oData.BackToListaCajas;

          let posiciones = [];

          if (fromList === true && posex) {
            posiciones.push(posex);
          }

          if (fromComp === true) {
            if (comp !== void 0) {
              for (var i = 0; i < comp.results.length; i++) {
                posiciones.push(comp.results[i].Posicion);
              }
            } else if (posInd !== void 0) {
              for (var i = 0; i < posInd.length; i++) {
                posiciones.push(posInd[i]);
              }
            }
          }

          //Si los arreglos están vaciós enviamos ""
          if (posiciones.length === 0 || posiciones[0] === "") {
            let stPos = posiciones.toString();
            posiciones = stPos;
          }

          var kit = oData.ComponenteSeleccioandoKit || "";

          var diccionarioJSON = {
            ubicacion: {
              pedidoid: null,
              biblioteca: "QR",
            },
            metadatos: {
              QRID: ump.split(": ").pop(),
              QRPV: pedido,
              QRPos: posiciones,
              QROp: "",
              QRSeriales: "",
              QRKit: kit,
              QROrdenF: "",
              QRTipo: "SAT",
            },
          };

          //Limpiamos para que estas variables, solo se llenen al pasar por DatosComponente

          formData.append("diccionario", JSON.stringify(diccionarioJSON));

          //var diccionarioJson = JSON.stringify(diccionario);

          var urlApiSharepoint = model.oData.IpSharepoint + "/api/sharepoint/GetDocQR"; //23APP021: Reemplazamos el método GetDoc por el nuevo GetDocQR
          const timeoutMs = model.getProperty("/timeOutSecsSharepoint");

          var callback;          
          console.log("[loadData] Enviando a:", urlApiSharepoint);
          console.log("[loadData] Diccionario:", diccionarioJSON);

          model.setProperty("/busyIndicatorVisible", true);
          var url = sap.ui.getCore().getModel().oData.IpSharepoint;
          this.timeout(timeoutMs, fetch(model.oData.IpSharepoint))
            .then(() => {
              return fetch(urlApiSharepoint, {
                method: "POST",
                body: formData,
                headers: { "X-API-KEY": "bddcebe2-0088-466c-8eb2-6aabde8627fd" }
              });
            })
            .then(res => {
              if (!res.ok) throw new Error("Fetch error status: " + res.status + "Respuesta: ", res);
              return res.json();
            })
            .then(response => {
              console.log("[loadData] Respuesta:", response);
              that.llenarModelo(response);
            })
            .catch((err) => {
              console.error("[loadData] Error:", err);
              // var bundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
              // var titleStr = bundle.getText("sharepointErrorConection");
              // sap.m.MessageToast.show(titleStr);
              const message = 'Error: ' + err
              sap.m.MessageToast.show(message);
              model.setProperty("/busyIndicatorVisible", false);
              that.byId("button0_goBack").setEnabled(true);
            });

          } catch (err) {
            console.error("[loadData] Error inesperado:", err);
            sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
          }
        },

        llenarModelo: function (response) {
          console.log("[llenarModelo] Inicio con respuesta:", response);
          try {
            const model = sap.ui.getCore().getModel();
            const numFotos = response?.length || 0;
            model.setProperty("/Componente/checkImage", numFotos);
          if (!response || numFotos === 0) {
            console.log("[llenarModelo - alt] No hay imágenes");
            const oModelEmpty = new JSONModel({ imagenes: [] });
            this.byId("list").setModel(oModelEmpty);
            model.setProperty("/busyIndicatorVisible", false);
            ["button_camera", "button_delete_all_checked", "button0_goBack"].forEach(id =>
              this.byId(id).setEnabled(true)
            );
            return;
          }
       
          // Convertimos la respuesta en el formato deseado con map()
          var imagenesArray = response.map((foto) => ({
              description: foto.FileName.split(".")[0],
              imageUrl: "data:image/gif;base64," + foto.Content,
              imageId: foto.DocumentId,
              metadatos: foto.Metadatos,
              url: foto.Url,
          }));
       
          // Ordenar imágenes por el número al final del nombre
          imagenesArray.sort((a, b) => {
              var numA = a.description.match(/\d+$/);  // Extraer número final
              var numB = b.description.match(/\d+$/);
              return (numA ? parseInt(numA[0], 10) : 0) - (numB ? parseInt(numB[0], 10) : 0);
          });
       
          // Crear y asignar el modelo
          var oModel = new JSONModel({ imagenes: imagenesArray });
          this.byId("list").setModel(oModel);
          console.log("[llenarModelo] Imágenes cargadas:", imagenesArray);
       
          // Habilitar botones
          sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
          this.byId("button_camera").setEnabled(true);
          this.byId("button_delete_all_checked").setEnabled(true);
          this.byId("button0_goBack").setEnabled(true);
          } catch (err) {
            console.error("[llenarModelo] Error:", err);
            sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
          }
        },

        openCamera: function () {
          //  var captureSuccess = this.captureSuccess;
          // var captureError = this.captureError;
          //   // Launch device camera application, s
          //   // allowing user to capture up to 2 images
          //   navigator.device.capture.captureImage(captureSuccess, captureError, {limit: 1});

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
              quality: 50,
              correctOrientation: true,
              cameraDirection: navigator.camera.Direction.BACK,
              destinationType: navigator.camera.DestinationType.FILE_URI,
              sourceType: navigator.camera.PictureSourceType.CAMERA,
            },
          );
        },

        sanitizeFileName: function (fileName) {
          return fileName.replace(/["#%*:<>?/\\|]/g, '_');
        },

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

            var oData = model.oData.ComponenteSeleccioando;
            var ump = oData.ComponenteSeleccioandoCodigoQr.split(": ").pop();
            var pedido = oData.DocPedido;
            var comp = oData.ComponenteSeleccioandoPosiciones;
            var posInd = oData.ComponenteSeleccioandoPosicionesInd;
            var posex = oData.PosPedido;
            var fromComp = model.oData.backToDatosComponente;
            var fromList = model.oData.BackToListaCajas;

            console.log('UMP A GUARDAR IMG COMPONENTE: ', ump);

            let posiciones = [];
            if (fromList === true && posex) {
              posiciones.push(posex);
            }
            if (fromComp === true) {
              if (comp !== undefined) {
                for (let i = 0; i < comp.results.length; i++) {
                  posiciones.push(comp.results[i].Posicion);
                }
              } else if (posInd !== undefined) {
                for (let i = 0; i < posInd.length; i++) {
                  posiciones.push(posInd[i]);
                }
              }
            }

            if (posiciones.length === 0 || posiciones[0] === "") {
              posiciones = posiciones.toString();
            }

            var kit = oData.ComponenteSeleccioandoKit;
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
            
            console.log('NOMBRE DE LA IMAGEN COMPONENTE: ', options.fileName)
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
            ["button_camera", "button_delete_all_checked", "button0_goBack"].forEach(id =>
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
                  var ths = sap.ui.getCore().getModel().getProperty("/that");
                  model.setProperty("/busyIndicatorVisible", false);
                  var IDFoto = r.response.substr(r.response.indexOf("AMPO")).replace(/["\r\n]/g, "").trim();
                  ths.subirFotoSinHablarConShare(IDFoto);
                },
                function fail(evt) {
                  console.error("Error al subir archivo:", evt.body);
                  model.setProperty("/busyIndicatorVisible", false);
                  const dialog = new sap.m.Dialog({
                    title: "ERROR",
                    type: "Message",
                    content: new sap.m.Text({ text: "Error al subir imagen" }),
                    endButton: new sap.m.Button({
                      text: "OK",
                      press: function () {
                        dialog.close();
                        ["button_camera", "button_delete_all_checked", "button0_goBack"].forEach(id =>
                          thisDom.byId(id).setEnabled(true)
                        );
                      }
                    }),
                    afterClose: function () {
                      dialog.destroy();
                      ["button_camera", "button_delete_all_checked", "button0_goBack"].forEach(id =>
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
              ["button_camera", "button_delete_all_checked", "button0_goBack"].forEach(id =>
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

              ["button_camera", "button_delete_all_checked", "button0_goBack"].forEach(id =>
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
                var numeroFotos = sap.ui
                  .getCore()
                  .getModel()
                  .getProperty("/Componente/checkImage");
                numeroFotos += numeroABorrar;
                sap.ui
                  .getCore()
                  .getModel()
                  .setProperty("/Componente/checkImage", numeroFotos);
                dialog.close();
              },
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
        },

        borrarImagenesSeleccionadas: function (toBorrar) {
          var that = this;
          sap.ui
            .getCore()
            .getModel()
            .setProperty("/busyIndicatorVisible", true);
          var boolOneTime = false;
          var numeroABorrar = sap.ui
            .getCore()
            .getModel()
            .getProperty("/numeroABorrar");
          ["button_camera", "button_delete_all_checked", "button0_goBack"]
            .forEach(id => that.byId(id).setEnabled(false));

          var urlFetch = sap.ui.getCore().getModel().oData.IpSharepoint;
          this.timeout(
            sap.ui.getCore().getModel().getProperty("/timeOutSecsSharepoint"),
            fetch(urlFetch),
          )
            .then(function (response) {
              // sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
              //bucle para guardar en el modelo los datos de las imagenes a borrar.
              const apiKey = "bddcebe2-0088-466c-8eb2-6aabde8627fd";
              const borrarPromises = [];
              
              for (let i = 0; i < numeroABorrar; i++) {
                var url =
                sap.ui.getCore().getModel().oData.IpSharepoint +
                "/api/sharepoint/DelDoc?sDocumentoId=" +
                sap.ui
                  .getCore()
                  .getModel()
                  .getProperty("/borrar" + i);
                console.log(`BORRAR LINK (${i}):`, url);
              
                const promise = fetch(url, {
                  method: "DELETE",
                  headers: { "X-API-KEY": apiKey },
                })
                  .then((res) => {
                    console.log(`RESPUESTA (${i}):`, res.status, res.ok);
                    if (!res.ok) {
                      throw new Error(`Error al eliminar imagen (código: ${res.status})`);
                    }
                    return res.json();
                  });
              
                borrarPromises.push(promise);
              }
              
              // Esperar que todas terminen
              Promise.allSettled(borrarPromises)
                .then((results) => {
                  let huboErrores = false;
              
                  results.forEach((result, idx) => {
                    if (result.status === "fulfilled") {
                      console.log(`Imagen ${idx} eliminada correctamente`, result.value);
                    } else {
                      console.error(`Error eliminando imagen ${idx}:`, result.reason);
                      huboErrores = true;
                    }
                  });
              
                  // Actualizar vista y estado
                  boolOneTime = that.actualizarVista(toBorrar, boolOneTime);
                  ["button_camera", "button_delete_all_checked", "button0_goBack"]
                    .forEach(id => that.byId(id).setEnabled(true));
                  model.setProperty("/busyIndicatorVisible", false);
              
                  if (huboErrores) {
                    const dialog = new sap.m.Dialog({
                      title: "ERROR",
                      type: "Message",
                      content: new sap.m.Text({ text: "Una o más imágenes no se pudieron eliminar." }),
                      endButton: new sap.m.Button({
                        text: "OK",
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
                })
                .catch((err) => {
                  console.error("Error general:", err);
                  model.setProperty("/busyIndicatorVisible", false);
              
                  const dialog = new sap.m.Dialog({
                    title: "ERROR",
                    type: "Message",
                    content: new sap.m.Text({ text: `Error inesperado: ${err.message}` }),
                    endButton: new sap.m.Button({
                      text: "OK",
                      press: function () {
                        dialog.close();
                      }
                    }),
                    afterClose: function () {
                      dialog.destroy();
                    }
                  });
                  dialog.open();
                });
            })
            .catch((err) => {
              console.log("error", err);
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
              ["button_camera", "button_delete_all_checked", "button0_goBack"]
                .forEach(id => that.byId(id).setEnabled(false));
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
          model.setProperty("/busyIndicatorVisible", false);
          return true;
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
              var backToDatosComponente = sap.ui
                .getCore()
                .getModel()
                .getProperty("/backToDatosComponente");
              //eventBus.publish("MainDetailChannelInformacionCaja", "onNavigateEventInformacionCaja", sap.ui.getCore().getModel());
              if (backToDatosComponente) {
                sap.ui
                  .getCore()
                  .getModel()
                  .setProperty("/backToDatosComponente", false);
                that.byId("button0_goBack_Component").fireEvent("press");
              } else {
                that
                  .byId("button0_goBack_DatosComponenteAnnadirComopnenteToCaja")
                  .fireEvent("press");
              }
            })
            .catch((err) => {
              console.log("error");
              // var oResourceBundle = that
              //   .getOwnerComponent()
              //   .getModel("i18n")
              //   .getResourceBundle();
              // var titleStr = oResourceBundle.getText(
              //   "sharepointErrorConection",
              // );
              // sap.m.MessageToast.show(titleStr);
              const message = 'Error: ' + err
              sap.m.MessageToast.show(message);
              sap.ui
                .getCore()
                .getModel()
                .setProperty("/busyIndicatorVisible", false);
            });
        },

        /**
         *@memberOf SAT.controller.imageGallery
         */
        action: function (oEvent) {
          var that = this;
          that.byId("button_camera").setEnabled(false);
            that.byId("button_delete_all_checked").setEnabled(false);
            that.byId("button0_goBack").setEnabled(false);
          var eventBus = sap.ui.getCore().getEventBus();

          //eventBus.publish("MainDetailChannelModificarDatosCaja", "onNavigateEventModificarDatosCaja", sap.ui.getCore().getModel());
          var selectedButton = oEvent.mParameters.id.substring(
            oEvent.mParameters.id.lastIndexOf("--button") + 2,
            oEvent.mParameters.id.length,
          );
          if (selectedButton === "button0_goBack_Component") {
            eventBus.publish(
              "DetailChannelDatosComponente",
              "NavigateEventDatosComponente",
              sap.ui.getCore().getModel(),
            );
          }

          if (
            selectedButton ===
            "button0_goBack_DatosComponenteAnnadirComopnenteToCaja"
          ) {
            eventBus.publish(
              "MainDetailChannelDatosComponenteNuevaCaja",
              "onNavigateEventDatosComponenteNuevaCaja",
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
      },
    );
    return ListController;
  },
);
