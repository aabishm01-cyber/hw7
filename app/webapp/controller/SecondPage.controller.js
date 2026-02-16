sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
  ], function (Controller, Filter, FilterOperator, Sorter, JSONModel, Fragment, MessageToast, MessageBox) {
    "use strict";
  
    return Controller.extend("lecture7.controller.SecondPage", {
  
      _sStatusKey: "ALL",
      _sQuery: "",
      _sSortKey: null,
      _bSortDesc: false,
  
      onInit: function () {
        this.getView().setModel(new JSONModel({
          Name: "sap-icon://sort",
          Price_amount: "sap-icon://sort",
          Rating: "sap-icon://sort",
          Status: "sap-icon://sort"
        }), "sortModel");
  
        this.getOwnerComponent().getRouter()
          .getRoute("SecondPage")
          .attachPatternMatched(this._onRouteMatched, this);
      },
  
      _onRouteMatched: function (oEvent) {
        const sStoreId = oEvent.getParameter("arguments").id;
  

        const sStorePath = "/Stores(guid'" + sStoreId + "')";
        this.getView().bindElement({ path: sStorePath });
  
     
        const oTable = this.byId("productsTable");
        if (oTable) {
          const oInfo = oTable.getBindingInfo("items"); 
          oTable.bindItems({
            path: "Products",
            template: oInfo.template
          });
        }
  
        setTimeout(() => this._applyQuery(), 0);
      },
  
      onNavToStoreList: function () {
        this.getOwnerComponent().getRouter().navTo("FirstPage");
      },
  

      onStatusSelect: function (oEvent) {
        this._sStatusKey = oEvent.getParameter("key") || "ALL";
        this._applyQuery();
      },

      onOpenCreateProduct: async function () {
        if (!this._oCreateProductDialog) {
          this._oCreateProductDialog = await Fragment.load({
            id: this.getView().getId(),
            name: "lecture7.view.CreateProductDialog",
            controller: this
          });
          this.getView().addDependent(this._oCreateProductDialog);
        }
        this._resetCreateProductForm();
        this._oCreateProductDialog.open();
      },
      
      onCancelCreateProduct: function () {
        if (this._oCreateProductDialog) this._oCreateProductDialog.close();
      },

      onCreateProduct: function () {
        const oView = this.getView();
        const oModel = this.getOwnerComponent().getModel();
      
        const sStoreId = oView.getBindingContext().getProperty("ID"); 
      
        const sName = oView.byId("cpName").getValue().trim();
        const sPrice = oView.byId("cpPrice").getValue().trim();
        const sSpecs = oView.byId("cpSpecs").getValue().trim();
        const sRating = oView.byId("cpRating").getValue().trim();
        const sSupplierInfo = oView.byId("cpSupplierInfo").getValue().trim();
        const sMadeIn = oView.byId("cpMadeIn").getValue().trim();
        const sCompany = oView.byId("cpCompany").getValue().trim();
        const sStatus = oView.byId("cpStatus").getSelectedKey();
      
        // validation (must fill all)
        if (!sName || !sPrice || !sSpecs || !sRating || !sSupplierInfo || !sMadeIn || !sCompany || !sStatus) {
          MessageBox.error("Please fill all fields.");
          return;
        }
      
        const iRating = parseInt(sRating, 10);
        if (isNaN(iRating) || iRating < 0 || iRating > 5) {
          MessageBox.error("Rating must be between 0 and 5.");
          return;
        }
      
        const oPayload = {
          Name: sName,
          Price_amount: parseFloat(sPrice),
          Price_currency: "USD",          
          Specs: sSpecs,
          Rating: iRating,
          SupplierInfo: sSupplierInfo,
          MadeIn: sMadeIn,
          ProductionCompanyName: sCompany,
          Status: sStatus,
          Store_ID: sStoreId
        };
      
        oModel.create("/Products", oPayload, {
          success: () => {
            MessageToast.show("Product created");
            oModel.refresh(true);
            this._oCreateProductDialog.close();
          },
          error: () => MessageBox.error("Failed to create product")
        });
      },

      onDeleteProduct: function (oEvent) {
        oEvent.cancelBubble(); 
        const oCtx = oEvent.getSource().getBindingContext();
        const sPath = oCtx.getPath();
        const oModel = this.getOwnerComponent().getModel();
      
        MessageBox.confirm("Delete this product?", {
          actions: ["Delete", "Cancel"],
          emphasizedAction: "Delete",
          onClose: (sAction) => {
            if (sAction !== "Delete") return;
      
            oModel.remove(sPath, {
              success: () => {
                MessageToast.show("Product deleted");
                oModel.refresh(true);
              },
              error: () => MessageBox.error("Failed to delete product")
            });
          }
        });
      },

      onEditProduct: async function (oEvent) {
        oEvent.cancelBubble(); 
        const oCtx = oEvent.getSource().getBindingContext();
        this._sEditProductPath = oCtx.getPath();
      
        if (!this._oEditProductDialog) {
          this._oEditProductDialog = await Fragment.load({
            id: this.getView().getId(),
            name: "lecture7.view.EditProductDialog",
            controller: this
          });
          this.getView().addDependent(this._oEditProductDialog);
        }
      

        const oView = this.getView();
        oView.byId("epName").setValue(oCtx.getProperty("Name") || "");
        oView.byId("epPrice").setValue(String(oCtx.getProperty("Price_amount") || ""));
        oView.byId("epSpecs").setValue(oCtx.getProperty("Specs") || "");
        oView.byId("epRating").setValue(String(oCtx.getProperty("Rating") || ""));
        oView.byId("epSupplierInfo").setValue(oCtx.getProperty("SupplierInfo") || "");
        oView.byId("epMadeIn").setValue(oCtx.getProperty("MadeIn") || "");
        oView.byId("epCompany").setValue(oCtx.getProperty("ProductionCompanyName") || "");
        oView.byId("epStatus").setSelectedKey(oCtx.getProperty("Status") || "OK");
      
        this._oEditProductDialog.open();
      },
      
      onCancelEditProduct: function () {
        if (this._oEditProductDialog) this._oEditProductDialog.close();
      },

      onSaveProduct: function () {
        const oView = this.getView();
        const oModel = this.getOwnerComponent().getModel();
      
        const sName = oView.byId("epName").getValue().trim();
        const sPrice = oView.byId("epPrice").getValue().trim();
        const sSpecs = oView.byId("epSpecs").getValue().trim();
        const sRating = oView.byId("epRating").getValue().trim();
        const sSupplierInfo = oView.byId("epSupplierInfo").getValue().trim();
        const sMadeIn = oView.byId("epMadeIn").getValue().trim();
        const sCompany = oView.byId("epCompany").getValue().trim();
        const sStatus = oView.byId("epStatus").getSelectedKey();
      
        if (!sName || !sPrice || !sSpecs || !sRating || !sSupplierInfo || !sMadeIn || !sCompany || !sStatus) {
          MessageBox.error("Please fill all fields.");
          return;
        }
      
        const iRating = parseInt(sRating, 10);
        if (isNaN(iRating) || iRating < 0 || iRating > 5) {
          MessageBox.error("Rating must be between 0 and 5.");
          return;
        }
      
        const oPayload = {
          Name: sName,
          Price_amount: parseFloat(sPrice),
          Specs: sSpecs,
          Rating: iRating,
          SupplierInfo: sSupplierInfo,
          MadeIn: sMadeIn,
          ProductionCompanyName: sCompany,
          Status: sStatus
        };
      
        oModel.update(this._sEditProductPath, oPayload, {
          success: () => {
            MessageToast.show("Product updated");
            oModel.refresh(true);
            this._oEditProductDialog.close();
          },
          error: () => MessageBox.error("Failed to update product")
        });
      },

      _resetCreateProductForm: function () {
        const oView = this.getView();
        if (oView.byId("cpName")) {
          oView.byId("cpName").setValue("");
          oView.byId("cpPrice").setValue("");
          oView.byId("cpSpecs").setValue("");
          oView.byId("cpRating").setValue("");
          oView.byId("cpSupplierInfo").setValue("");
          oView.byId("cpMadeIn").setValue("");
          oView.byId("cpCompany").setValue("");
          oView.byId("cpStatus").setSelectedKey("OK");
        }
      },
  

      onProductSearch: function (oEvent) {
        this._sQuery = (oEvent.getParameter("newValue") || "").trim();
        this._applyQuery();
      },

      onProductPress: function (oEvent) {
        const oCtx = oEvent.getSource().getBindingContext();
        const sProductId = oCtx.getProperty("ID");
      
        const sStoreId = this.getView().getBindingContext().getProperty("ID");
      
        this.getOwnerComponent().getRouter().navTo("ThirdPage", {
          storeId: sStoreId,
          productId: sProductId
        });
    },      

    onDeleteStore: function () {
        const oModel = this.getOwnerComponent().getModel();
        const sPath = this.getView().getBindingContext().getPath();
      
        oModel.remove(sPath, {
          success: () => {
            sap.m.MessageToast.show("Store deleted");
            this.getOwnerComponent().getRouter().navTo("FirstPage", {}, true);
          },
          error: () => {
            sap.m.MessageBox.error("Failed to delete store");
          }
        });
      },
  

      onSortPress: function (oEvent) {
        const sKey = oEvent.getSource().data("sortKey");
  
        if (this._sSortKey === sKey) {
          this._bSortDesc = !this._bSortDesc;
        } else {
          this._sSortKey = sKey;
          this._bSortDesc = false;
        }
  
        this._updateSortIcons();
        this._applyQuery();
      },
  
      _updateSortIcons: function () {
        const oSortModel = this.getView().getModel("sortModel");
        const oData = oSortModel.getData();

        Object.keys(oData).forEach(k => oData[k] = "sap-icon://sort");
  

        if (this._sSortKey) {
          oData[this._sSortKey] = this._bSortDesc
            ? "sap-icon://sort-descending"
            : "sap-icon://sort-ascending";
        }
  
        oSortModel.refresh(true);
      },
  

      _applyQuery: function () {
        const oTable = this.byId("productsTable");
        if (!oTable) return;
  
        const oBinding = oTable.getBinding("items");
        if (!oBinding) return;
  
        const aFilters = [];
  

        if (this._sStatusKey && this._sStatusKey !== "ALL") {
          aFilters.push(new Filter("Status", FilterOperator.EQ, this._sStatusKey));
        }

        if (this._sQuery) {
            const q = this._sQuery;
            const n = Number(q);
            const bIsNumber = !isNaN(n);
          
            const aOr = [
              new Filter({ path: "Name", operator: FilterOperator.Contains, value1: q, caseSensitive: false }),
              new Filter({ path: "Specs", operator: FilterOperator.Contains, value1: q, caseSensitive: false }),
              new Filter({ path: "SupplierInfo", operator: FilterOperator.Contains, value1: q, caseSensitive: false }),
              new Filter({ path: "MadeIn", operator: FilterOperator.Contains, value1: q, caseSensitive: false }),
              new Filter({ path: "ProductionCompanyName", operator: FilterOperator.Contains, value1: q, caseSensitive: false }),
              new Filter({ path: "Status", operator: FilterOperator.Contains, value1: q, caseSensitive: false }),
              new Filter({ path: "Price_currency", operator: FilterOperator.Contains, value1: q, caseSensitive: false })
            ];
          
            if (bIsNumber) {
              aOr.push(new Filter({ path: "Price_amount", operator: FilterOperator.EQ, value1: n }));
              aOr.push(new Filter({ path: "Rating", operator: FilterOperator.EQ, value1: n }));
            }
          
            aFilters.push(new Filter({ filters: aOr, and: false }));
          }
  

        oBinding.filter(aFilters);

        if (this._sSortKey) {
          oBinding.sort([new Sorter(this._sSortKey, this._bSortDesc)]);
        } else {
          oBinding.sort([]);
        }
      }
  
    });
  });