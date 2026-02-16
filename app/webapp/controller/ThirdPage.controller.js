sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
  ], function (Controller, MessageToast, MessageBox, Filter, FilterOperator) {
    "use strict";
  
    return Controller.extend("lecture7.controller.ThirdPage", {
  
      onInit: function () {
        this.getOwnerComponent().getRouter()
          .getRoute("ThirdPage")
          .attachPatternMatched(this._onRouteMatched, this);
      },
  
      _onRouteMatched: function (oEvent) {
        this._sStoreId = oEvent.getParameter("arguments").storeId;
        this._sProductId = oEvent.getParameter("arguments").productId;
  
    
        this.getView().bindElement({
            path: "/Products(guid'" + this._sProductId + "')"
          });
  
        this._resetForm();
  
 
        this._applyCommentsFilter();
      },
  
      _applyCommentsFilter: function () {
        const oList = this.byId("commentsList");
        if (!oList) return;
  
        const oBinding = oList.getBinding("items");
  

        if (!oBinding) {
          setTimeout(this._applyCommentsFilter.bind(this), 0);
          return;
        }
  
        oBinding.filter([
          new Filter("Product_ID", FilterOperator.EQ, this._sProductId)
        ]);
      },
  
      onNavToStoreList: function () {
        this.getOwnerComponent().getRouter().navTo("FirstPage", {}, true);
      },
  
      onNavBackToStoreDetails: function () {
        this.getOwnerComponent().getRouter().navTo("SecondPage", { id: this._sStoreId }, true);
      },
  
      onSendComment: function () {
        const oView = this.getView();
        const oModel = this.getOwnerComponent().getModel();
  
        const oAuthor = oView.byId("authorInput");
        const oMsg = oView.byId("messageInput");
        const oRating = oView.byId("commentRating");
  
        const sAuthor = (oAuthor.getValue() || "").trim();
        const sMessage = (oMsg.getValue() || "").trim();
        const iRating = oRating.getValue();
  
        oAuthor.setValueState("None");
        oMsg.setValueState("None");
  
        let bValid = true;
  
        if (!sAuthor) {
          oAuthor.setValueState("Error");
          oAuthor.setValueStateText("Author is required");
          bValid = false;
        }
  
        if (!sMessage) {
          oMsg.setValueState("Error");
          oMsg.setValueStateText("Message is required");
          bValid = false;
        }
  
        if (!iRating || iRating < 1) {
          MessageBox.error("Rating is required (1 to 5).");
          bValid = false;
        }
  
        if (!bValid) return;
  
        const oPayload = {
          Author: sAuthor,
          Message: sMessage,
          Rating: iRating,
          Product_ID: this._sProductId
        };
  
        oModel.create("/ProductComments", oPayload, {
          success: () => {
            MessageToast.show("Comment added successfully");

            const oList = this.byId("commentsList");
            oList.getBinding("items").refresh();
  
          
            this._applyCommentsFilter();
  
            this._resetForm();
          },
          error: () => MessageBox.error("Failed to add comment.")
        });
      },
  
      _resetForm: function () {
        const oView = this.getView();
        oView.byId("authorInput").setValue("");
        oView.byId("authorInput").setValueState("None");
  
        oView.byId("messageInput").setValue("");
        oView.byId("messageInput").setValueState("None");
  
        oView.byId("commentRating").setValue(0);
      }
  
    });
  });