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
      "Expediciones.controller.imageGalleryExp",
      {
        //onBeforeRendering: function  Necesaria para volver a llamar a las fotos de Shareopoint siempre que se llegue a esta pantalla.
        onBeforeRendering: function () {
          var eventBus = sap.ui.getCore().getEventBus();

          // cada vez que llegue de la otra aclase se llame a la funcion
          // 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
          eventBus.subscribe(
            "aVerValvulaAbierta",
            "eventaVerValvulaAbierta",
            this.onDataReceived,
            this,
          );
          this.onDataReceived(
            "aVerValvulaAbierta",
            "eventaVerValvulaAbierta",
            sap.ui.getCore().getModel(),
          );

          //eventBus.subscribe("actualizarPeso", "eventoDeActualizarPeso", this.onDataReceived, this);
        },

        onDataReceived: function () {
          this.onInit();
        },

        onInit: function (evt) {
          this.byId("button_camera").setEnabled(false);
          this.byId("button_delete_all_checked").setEnabled(false);
          this.byId("button0_1551882770028").setEnabled(false);
          var oResourceBundle = this.getOwnerComponent()
            .getModel("i18n")
            .getResourceBundle();

          var errorServer = oResourceBundle.getText(
            "error_connection_server_sharepoint",
          );

          this.byId("panel").setModel(sap.ui.getCore().getModel());
          this.byId("list").setModel(null);

          this.byId("panel").setModel(sap.ui.getCore().getModel());
          console.log('ENTRA A PANTALLA EXP')

          var that = this;

          var ump = sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump;
          var pedido = sap.ui.getCore().getModel().oData.cajaAVisualizar.Pedido;
          var compInf = sap.ui.getCore().getModel().oData
            .cajaAVisualizar.OD8UMpIntSet;

          let seriales = [];
          const posicionesPed = [];
          const kits = [];

          for (var i = 0; i < compInf.results.length; i++) {
            seriales.push(compInf.results[i].Serial);
            posicionesPed.push(compInf.results[i].PosPed);

            if (compInf.results[i].Kit !== "") {
              kits.push(compInf.results[i].Kit);
            }
          }

          let uniquePosPed = [];
          uniquePosPed = posicionesPed.filter((item, index) => {
            return posicionesPed.indexOf(item) === index;
          });
          uniquePosPed.sort();

          let uniqueKits = [];
          uniqueKits = kits.filter((item, index) => {
            return kits.indexOf(item) === index;
          });
          uniqueKits.sort();

          //Si los arreglos están vaciós enviamos ""
          if (uniquePosPed.length === 0 || uniquePosPed[0] === "") {
            let stPos = uniquePosPed.toString();
            uniquePosPed = stPos;
          }

          if (seriales.length === 0 || seriales[0] === "") {
            let stSer = seriales.toString();
            seriales = stSer;
          }

          if (uniqueKits.length === 0 || uniqueKits[0] === "") {
            let stKits = uniqueKits.toString();
            uniqueKits = stKits;
          }

          var formData = new FormData();

          var diccionarioJSON = {
            ubicacion: {
              pedidoid: null,
              biblioteca: "QR",
            },
            metadatos: {
              QRID: ump,
              QRPV: pedido,
              QRPos: uniquePosPed,
              QROp: "",
              QRSeriales: seriales,
              QRKit: uniqueKits,
              QROrdenF: "",
              QRTipo: "Expediciones",
            },
          };

          formData.append("diccionario", JSON.stringify(diccionarioJSON));

          //var diccionarioJson = JSON.stringify(diccionario);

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
              // process response
              //}).catch(function(error) {
              // might be a timeout error
              //})

              //this.comprobarConexion(url, 0, 1000).then( image => {
              console.log("Conexión con server SAP establecida.");
              console.time("Tiempo total petición");
 
              console.time("Tiempo petición API");
              fetch(urlApiSharepoint, {
                method: "POST", // or 'PUT'
                body: formData, // data can be `string` or {object}!
                headers: {
                  "X-API-KEY": "bddcebe2-0088-466c-8eb2-6aabde8627fd",
                },
              })
                .then((res) => {
                  console.timeEnd("Tiempo petición API"); // Fin del tiempo de la petición
                  return res.json();
                })
                .then((response) => {
                  console.time("Tiempo llenarModelo");
                  that.llenarModelo(response)
                  console.timeEnd("Tiempo llenarModelo"); // Fin del tiempo del método llenarModelo
                  console.log("Si está llegando a llenar el modelo EXP", response);
                  console.timeEnd("Tiempo total petición"); // Fin del tiempo total
                })
                .catch((error) => {
                  console.timeEnd("Tiempo total petición");
                  console.error("Error:", error)
                });
            })
            .catch((err) => {
              console.log("error", err);
              sap.m.MessageToast.show(errorServer);
              sap.ui
                .getCore()
                .getModel()
                .setProperty("/busyIndicatorVisible", false);
            });
        },

        llenarModelo: function (response) {
          console.log('exp length ', response.length, response)
          if (!response || response.length === 0) {
            var oModelEmpty = new JSONModel({ imagenes: [] });
            this.byId("list").setModel(oModelEmpty);
            sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
            this.byId("button_camera").setEnabled(true);
            this.byId("button_delete_all_checked").setEnabled(true);
            this.byId("button0_1551882770028").setEnabled(true);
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
       
          // Habilitar botones
          sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
          this.byId("button_camera").setEnabled(true);
          this.byId("button_delete_all_checked").setEnabled(true);
          this.byId("button0_1551882770028").setEnabled(true);
        },

        getOppositeOrientation: function () {
          const { type } = screen.orientation;
          return type.startsWith("portrait") ? "landscape" : "portrait";
        },

        // onSnapshot: function (oEvent) {
        // 	    // The image is inside oEvent, on the image parameter,
        // 	    // let's grab it.
        // 	    var sSnapshot = oEvent.getParameter("image")});
        // Do something with it!
        // As you see in the demo, you can attach it directly to a src of an Image.
        // Because it is already a text string it is also easy to POST to a server inside a json message.

        openCamera: function () {
          sap.ui.getCore().getModel().setProperty("/that", this);

          sap.ui
            .getCore()
            .getModel()
            .setProperty("/vistaDeLasFotos", this.getView().sId);

          var uploadPhoto = this.uploadPhoto;

          //     var  options = {
          //   x: 0,
          //   y: 0,
          //   width: window.screen.width,
          //   height: window.screen.height,
          //   camera: CameraPreview.CAMERA_DIRECTION.BACK,
          //   toBack: false,
          //   tapPhoto: true,
          //   tapFocus: false,
          //   previewDrag: false,
          //   storeToFile: false,
          //   disableExifHeaderStripping: false
          // };

          // CameraPreview.startCamera(options);

          // CameraPreview.takePicture({width:640, height:640, quality: 85}, uploadPhoto, function(message) { alert('get picture failed');})

          //const newOrientation = getOppositeOrientation();
          //screen.orientation.lock(newOrientation);

          sap.ui.getCore().getModel().setProperty("/this", this);

          navigator.camera.getPicture(
            uploadPhoto,
            function (message) {
              alert("get picture failed");
            },
            {
              quality: 50,
              cameraDirection: 0,
              correctOrientation: true,
              destinationType: navigator.camera.DestinationType.FILE_URI,
              sourceType: navigator.camera.PictureSourceType.CAMERA,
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

          var errorServer = oResourceBundle.getText(
            "error_connection_server_sharepoint",
          );
          var errorLoading = oResourceBundle.getText("error_upload_photo");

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

          var ump = sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump;

          //23APP021: 20.03.2024. Recuperamos las adicionales para concatenar en options.params
          var pedido = sap.ui.getCore().getModel().oData.cajaAVisualizar.Pedido;
          //var posPedido = sap.ui.getCore().getModel().oData.cajaAVisualizar.PosPedido;
          //var kit = sap.ui.getCore().getModel().oData.cajaAVisualizar.Kit;

          //Seriales
          var compInf = sap.ui.getCore().getModel().oData
            .cajaAVisualizar.OD8UMpIntSet;

          let seriales = [];
          const posicionesPed = [];
          const kits = [];

          for (var i = 0; i < compInf.results.length; i++) {
            seriales.push(compInf.results[i].Serial);
            posicionesPed.push(compInf.results[i].PosPed);

            if (compInf.results[i].Kit !== "") {
              kits.push(compInf.results[i].Kit);
            }
          }

          let uniquePosPed = [];
          uniquePosPed = posicionesPed.filter((item, index) => {
            return posicionesPed.indexOf(item) === index;
          });
          uniquePosPed.sort();

          let uniqueKits = [];
          uniqueKits = kits.filter((item, index) => {
            return kits.indexOf(item) === index;
          });
          uniqueKits.sort();

          //Si los arreglos están vaciós enviamos ""
          if (uniquePosPed.length === 0 || uniquePosPed[0] === "") {
            let stPos = uniquePosPed.toString();
            uniquePosPed = stPos;
          }

          if (seriales.length === 0 || seriales[0] === "") {
            let stSer = seriales.toString();
            seriales = stSer;
          }

          if (uniqueKits.length === 0 || uniqueKits[0] === "") {
            let stKits = uniqueKits.toString();
            uniqueKits = stKits;
          }

          var vistaDeLasFotos = sap.ui.getCore().getModel()
            .oData.vistaDeLasFotos;

          var foto = "";

          if (
            sap.ui
              .getCore()
              .byId(vistaDeLasFotos + "--list")
              .getItems().length > 0
          ) {
            const lista = sap.ui.getCore().byId(vistaDeLasFotos + "--list");
            const items = lista.getItems();
            const sortedItems = items.map(item => {
              const path = item.getBindingContextPath();
              const nombre = lista.getModel().getProperty(path);
              return { path, nombre };
            })
            // .sort((a, b) => {
            //   // Ordenar de menor a mayor basado en el nombre
            //   var numA = parseInt(a.nombre.description.slice(-3), 10);
            //   var numB = parseInt(b.nombre.description.slice(-3), 10);
            //   return numA - numB;
            // });
           
            // Obtener el último item del array ordenado
            const ultimoItem = sortedItems[sortedItems.length - 1];
            // Obtener el path del último item ordenado
            const bindingNumber = ultimoItem.nombre.description.substr(12);
            foto = parseInt(bindingNumber, 10) + 1;
          } else {
            foto = "001";
          }

          //23APP021: 20.03.2024. Reemplazamos esta línea, por info con ceros a la izq
          //options.fileName = ump + "_00" + foto  + ".jpg";
          var conCeros = foto.toString().padStart(3, "0");
          options.fileName = ump + "_" + conCeros + ".jpg";

          //23APP021: 20.03.2024. Llenamos Params con la info adicional de la imagen.
          //Enviamos en línea 265
          //options.params = {  value : JSON.stringify ( { ump 		 : ump,
          //											   pedido    : pedido,
          //											   item      : posPedido,
          //											   kit       : kit,
          //											   seriales  : seriales } ) } ;

          //options.fileName=imageURI.substr(imageURI.lastIndexOf('/')+1);
          options.mimeType = "image/jpg";

          var diccionarioJSON = {
            ubicacion: {
              pedidoid: null,
              biblioteca: "QR",
            },
            metadatos: {
              QRID: ump,
              QRPV: pedido,
              QRPos: uniquePosPed,
              QROp: "",
              QRSeriales: seriales,
              QRKit: uniqueKits,
              QROrdenF: "",
              QRTipo: "Expediciones",
            },
          };
          var params = new Object();

          // 	// 	// formData.append('diccionario', JSON.stringify(diccionarioJSON));
          params.diccionario = JSON.stringify(diccionarioJSON);
          //params.fichero = "imagen.jpg";
          // params.value2 = document.getElementById('file_name').value + "";
          // params.value3 = document.getElementById('file_description').value + "";
          options.params = params;

          //cambios jaime para optimizar tiempo de subida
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
          thisDom.byId("button_camera").setEnabled(false);
          thisDom.byId("button_delete_all_checked").setEnabled(false);
          thisDom.byId("button0_1551882770028").setEnabled(false);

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
                    text: "\xBF" + errorLoading,
                  }),

                  endButton: new Button({
                    text: "OK",
                    press: function () {
                      dialog.close();
                      thisDom.byId("button_camera").setEnabled(true);
                      thisDom.byId("button_delete_all_checked").setEnabled(true);
                      thisDom.byId("button0_1551882770028").setEnabled(true);
                    },
                  }),
                  afterClose: function () {
                    dialog.destroy();
                    thisDom.byId("button_camera").setEnabled(true);
                    thisDom.byId("button_delete_all_checked").setEnabled(true);
                    thisDom.byId("button0_1551882770028").setEnabled(true);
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
              console.log("error", err);
              sap.m.MessageToast.show(errorServer);
              sap.ui
                .getCore()
                .getModel()
                .setProperty("/busyIndicatorVisible", false);
              thisDom.byId("button_camera").setEnabled(true); 
              thisDom.byId("button_delete_all_checked").setEnabled(true);
              thisDom.byId("button0_1551882770028").setEnabled(true);
            });
        },

        //cambios jaime para optimizar tiempo de subida. Toda la funcion de abajo
        subirFotoSinHablarConShare: function (idFoto) {
          var oModel = this.byId("list").getModel();
          
          if (!oModel) {
              oModel = new sap.ui.model.json.JSONModel({ imagenes: [] });
              this.byId("list").setModel(oModel);
          }
      
          var that = this;
          var oData = oModel.getData(); // Se usa `getData()` en lugar de `oData`
      
          var url = sap.ui.getCore().getModel().getProperty("/path");
      
          if (!url) {
              console.error("No se encontró la URL de la imagen.");
              return;
          }
      
          that.getFileContentAsBase64(url, function (base64Image) {
              if (!base64Image) {
                  console.error("No se pudo obtener la imagen en formato base64.");
                  return;
              }
      
              console.log(base64Image);
      
              var metadatos = sap.ui.getCore().getModel().getProperty("/metadatos");
              var fileName = sap.ui.getCore().getModel().getProperty("/fileName");
              var path = sap.ui.getCore().getModel().getProperty("/path");
      
              var nuevaFoto = {
                  description: fileName || "Sin nombre",
                  imageUrl: base64Image,
                  imageId: idFoto,
                  metadatos: metadatos || {},
                  url: path || "",
              };
      
              if (!oData.imagenes) {
                  oData.imagenes = [];
              }
              oData.imagenes.push(nuevaFoto);
      
              oModel.setData(oData); // Se usa `setData()` en lugar de modificar `oModel.oData`
              that.byId("list").setModel(oModel);
      
              // Habilitar botones
              that.byId("button_camera").setEnabled(true);
              that.byId("button_delete_all_checked").setEnabled(true);
              that.byId("button0_1551882770028").setEnabled(true);
          });
      },      

        //cambios jaime para optimizar tiempo de subida. Toda la funcion de abajo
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
              // The most important point, use the readAsDatURL Method from the file plugin
              reader.readAsDataURL(file);
            });
          }
        },

        handlePress: function (evt) {
          var oResourceBundle = this.getOwnerComponent()
            .getModel("i18n")
            .getResourceBundle();

          var dialogClose = oResourceBundle.getText("label_close_image_press");

          var sSrc = evt.getSource().getTarget();
          var oDialog = new sap.m.Dialog({
            content: new sap.m.Image({
              src: sSrc,
            }),
            beginButton: new sap.m.Button({
              text: dialogClose,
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

          var si = oResourceBundle.getText("label_yes");
          var no = oResourceBundle.getText("label_no");

          var question_delete_images = oResourceBundle.getText(
            "question_delete_images",
          );
          var confirm = oResourceBundle.getText("images_confirm");
          var dialog = new Dialog({
            title: confirm,
            type: "Message",
            content: new Text({
              text: "\xBF" + question_delete_images + "?",
            }),
            beginButton: new Button({
              text: si,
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
                dialog.close();
              },
            }),
            endButton: new Button({
              text: no,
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

        timeout: function (ms, promise) {
          return new Promise(function (resolve, reject) {
            setTimeout(function () {
              reject(new Error("timeout"));
            }, ms);
            promise.then(resolve, reject);
          });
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
              console.log("error", err);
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

        /**
         *@memberOf SAT.controller.imageGallery
         */
        action: function (oEvent) {
          var that = this;
          that.byId("button_camera").setEnabled(false);
          that.byId("button_delete_all_checked").setEnabled(false);
          that.byId("button0_1551882770028").setEnabled(false);
          that.byId("list").setModel(null);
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
