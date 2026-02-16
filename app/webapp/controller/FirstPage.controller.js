sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
  ], function (Controller, Filter, FilterOperator, Fragment, MessageToast, MessageBox) {
    "use strict";
  
    return Controller.extend("lecture7.controller.FirstPage", {
  
        onStoreSearch: function (oEvent) {
            const q = (oEvent.getParameter("query") || "").trim(); 
            const oTable = this.byId("storesTable");
            const oBinding = oTable.getBinding("items");
            if (!oBinding) return;
          
            if (!q) {
              oBinding.filter([]);
              return;
            }
          
  
            const n = Number(q);
            const bIsNumber = !isNaN(n);
          
            const aOr = [
              new sap.ui.model.Filter({ path: "Name", operator: sap.ui.model.FilterOperator.Contains, value1: q, caseSensitive: false }),
              new sap.ui.model.Filter({ path: "Address", operator: sap.ui.model.FilterOperator.Contains, value1: q, caseSensitive: false })
            ];
          
            if (bIsNumber) {
              aOr.push(new sap.ui.model.Filter({ path: "FloorArea", operator: sap.ui.model.FilterOperator.EQ, value1: n }));
            }
          
            oBinding.filter([
              new sap.ui.model.Filter({ filters: aOr, and: false })
            ]);
          },
  
      onOpenCreateStore: function () {
        if (!this._oCreateDialog) {
          Fragment.load({
            id: this.getView().getId(),
            name: "lecture7.view.CreateStoreDialog",
            controller: this
          }).then(function (oDialog) {
            this._oCreateDialog = oDialog;
            this.getView().addDependent(oDialog);
            this._resetCreateDialog();
            oDialog.open();
          }.bind(this));
        } else {
          this._resetCreateDialog();
          this._oCreateDialog.open();
        }
      },
  
      onCancelCreateStore: function () {
        this._oCreateDialog.close();
        this._resetCreateDialog();
      },
  
      onCreateStore: function () {
        const oView = this.getView();
        const oModel = oView.getModel();
  
        const oName = oView.byId("inpName");
        const oEmail = oView.byId("inpEmail");
        const oPhone = oView.byId("inpPhone");
        const oAddress = oView.byId("inpAddress");
        const oEstablished = oView.byId("inpEstablished");
        const oFloor = oView.byId("inpFloorArea");
  
        const sName = (oName.getValue() || "").trim();
        const sEmail = (oEmail.getValue() || "").trim();
        const sPhone = (oPhone.getValue() || "").trim();
        const sAddress = (oAddress.getValue() || "").trim();
        const dEstablished = oEstablished.getDateValue();
        const sFloor = (oFloor.getValue() || "").trim();

        [oName, oEmail, oPhone, oAddress, oEstablished, oFloor].forEach(c => {
          c.setValueState("None");
          c.setValueStateText("");
        });
  
        let bValid = true;
  
        if (!sName) { oName.setValueState("Error"); oName.setValueStateText("Required"); bValid = false; }
        if (!sEmail) { oEmail.setValueState("Error"); oEmail.setValueStateText("Required"); bValid = false; }
        if (!sPhone) { oPhone.setValueState("Error"); oPhone.setValueStateText("Required"); bValid = false; }
        if (!sAddress) { oAddress.setValueState("Error"); oAddress.setValueStateText("Required"); bValid = false; }
        if (!dEstablished) { oEstablished.setValueState("Error"); oEstablished.setValueStateText("Required"); bValid = false; }
        if (!sFloor || isNaN(Number(sFloor))) { oFloor.setValueState("Error"); oFloor.setValueStateText("Number required"); bValid = false; }
  
        if (!bValid) return;
  
        const oPayload = {
          Name: sName,
          Email: sEmail,
          PhoneNumber: sPhone,
          Address: sAddress,
          Established: dEstablished, 
          FloorArea: Number(sFloor)
        };
  
        oModel.create("/Stores", oPayload, {
          success: () => {
            MessageToast.show("Store created");
  
            const oTable = this.byId("storesTable");
            const oBinding = oTable && oTable.getBinding("items");
            if (oBinding) oBinding.refresh(true);
  
            this._oCreateDialog.close();
            this._resetCreateDialog();
          },
          error: () => MessageBox.error("Failed to create store")
        });
      },
  
      _resetCreateDialog: function () {
        const oView = this.getView();
        ["inpName", "inpEmail", "inpPhone", "inpAddress", "inpFloorArea"].forEach(id => {
          const c = oView.byId(id);
          if (c) {
            c.setValue("");
            c.setValueState("None");
          }
        });
  
        const dt = oView.byId("inpEstablished");
        if (dt) {
          dt.setDateValue(null);
          dt.setValueState("None");
        }
      },
  
      onStorePress: function (oEvent) {
        const oItem = oEvent.getSource();
        const oCtx = oItem.getBindingContext();
        const sStoreId = oCtx.getProperty("ID");
  
        this.getOwnerComponent().getRouter().navTo("SecondPage", {
          id: sStoreId
        });
      }
  
    });
  });