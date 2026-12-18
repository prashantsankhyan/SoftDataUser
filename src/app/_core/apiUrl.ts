

export const ApiUrl ={ 
 ClinetLogin:'SoftDataAPI/client-login',
 getSubUser:'SoftDataAPI/get-sub-user-details',
 createSubUser:'SoftDataAPI/create-sub-user',
 deleteSubUser:'SoftDataAPI/delete-sub-user',
 subUserLogin:'SoftDataAPI/sub-user-login',
 getCompanyByClinetId:'SoftDataAPI/get-company-by-client-id',
 groupMasterByCompanyId:'SoftDataAPI/group-Master',
 getCompanyByPhoneNumber:'SoftDataAPI/subuser/company',
 getRegistrationType:'SoftDataAPI/regdtype/company',
 addRegistratioType:'SoftDataAPI/regdtype',
 getRegistrationBYId:'SoftDataAPI/regdtype',
 deleteRegistrationType:'SoftDataAPI/regdtype',
 getCategraryStaticForCompany:'SoftDataAPI/group-categories',
 addEditGroup:'SoftDataAPI/save-group',
 existGroup:'SoftDataAPI/check-group-exists',
 getGrorpForSubGroup:'SoftDataAPI/groups/company-zero',
 getGroupById:'SoftDataAPI/group-Maste-ById',
 getItemGroupBy:'SoftDataAPI/item-group-master',
 addEditItemGroup:'SoftDataAPI/add-edit-item-group',
 getItemGroupForEdit:'SoftDataAPI/item-group-masterById',
 deleteItemGroup:'SoftDataAPI/item-group-master-delete',
 getUnitMasterBy:'SoftDataAPI/unit-master/company',
 addEditUnitMaster:'SoftDataAPI/unit-master/add-edit',
 editUnitMasterById:'SoftDataAPI/unit-master',
 deleteUnitMaster:'SoftDataAPI/unit-master-delete',
 listOfUnitMaster:'SoftDataAPI/unit-master/company',

 AddEditAgent:'SoftDataAPI/agent-master-add-edit',
 listOfAgent:'SoftDataAPI/agent-master',
 editAgent:'SoftDataAPI/get-agent-by-id',
 deleteAgent:'SoftDataAPI/agent-master-delete',


 addEditCategory:'SoftDataAPI/category-master-add-edit',
 listOfCategory:'SoftDataAPI/category-master-by-company',
 editCategory:'SoftDataAPI/category-master-by-id',
 deleteCategory:'SoftDataAPI/category-master-delete',


 addEditTransport:'SoftDataAPI/transport-master-add-edit',
 getAndEdit:'SoftDataAPI/transport-master',
 deleteTransport:'SoftDataAPI/transport-master-delete',



 addEditHeading:'SoftDataAPI/heading-name-add-edit',
 listOfHeading:'SoftDataAPI/heading-names-by-company',
 getDataForEditHeading:'SoftDataAPI/heading-name-by-id',
 deleteHeading:'SoftDataAPI/heading-name-delete',


 
addEditGstVat:'SoftDataAPI/gst-vat-account-add-edit',
listOfGstVat:'SoftDataAPI/gst-vat-account-by-company',
getGstVat:'SoftDataAPI/gst-vat-account-by-id',
deleteGstVat:'SoftDataAPI/gst-vat-account-delete',


addEditSaleHeading:'SoftDataAPI/sale-heading-add-edit',
listSaleHeading:'SoftDataAPI/sale-heading-by-company',
getSaleHeading:'SoftDataAPI/by-id',
deleteSaleHeading:'SoftDataAPI/sale-headind-delete',


screenManagement:'SoftDataAPI/screen-management-save-update',
listOfScreenManagement:'SoftDataAPI/screen-management-by-company',



listOfItemMaster:'SoftDataAPI/get-all-item-master',
addEditItemMaster:'SoftDataAPI/add-edit-item-master',
alreadyExistItemMaster:'SoftDataAPI/check-item-exists',
getItemMasterForEdit:'SoftDataAPI/get-item-by-id',
deleteItemMaster:'SoftDataAPI/delete-item-by-id',
stockManagement:'SoftDataAPI/get-item-wise-stock',


listOfAccount:'SoftDataAPI/get-accounts-by-company',
addEditAccountMaster:'SoftDataAPI/add-edit-account-master',
getDataForEditAccount:'SoftDataAPI/get-account-by-id',
deleteAccountMaster:'SoftDataAPI/delete-account-by-id',
checkAccountExists:'SoftDataAPI/check-account-exists',
 addEditCity:'SoftDataAPI/add-edit-city',
getAllCity:'SoftDataAPI/get-city-details',


listOfTaxTable:'SoftDataAPI/get-tax-table-by-company',
addEditTaxTable:'SoftDataAPI/save-or-update-tax-table',
getTaxTaableForEdit:'SoftDataAPI/get-tax-table-by-id',
deleteTaxTable:'SoftDataAPI/delete-tax-table',


addEditSale:'SoftDataAPI/add-edit-Sale',
checkAlreadyExist:'SoftDataAPI/CheckSaleInvoiceNo',
listOfSaleData:'SoftDataAPI/sale-invoices',
invoiceNumberForSale:'SoftDataAPI/get-next-invoice-no',
getSaleDataForUpdate:'SoftDataAPI/get-sale-invoice-by-id',
permissionIncludeAndExclude:'SoftDataAPI/add-edit-sale-add-permission',

addEditNarration:'SoftDataAPI/add-edit-narration',
getNarrationList:'SoftDataAPI/get-narration-by-company',
getNarrationListToEdit:'SoftDataAPI/get-narration-by-id',
deleteNarration:'SoftDataAPI/delete-narration',


 getAllState:'SoftDataAPI/states',
 addEditState:'SoftDataAPI/add-edit-state',
 

 //pdf//
 getPdfForSale:'SoftDataAPI/get-sale-invoice-For-Pdf-id',


 ///payment Receipt voucher//


 addEditPaymentReceiptHeading:'SoftDataAPI/add-edit-payment-receipt-heading',
 getPaymentReceiptHeadingByCompanyId:'SoftDataAPI/get-all-payment-receipt-heading-by-company-id',
 editPaymentreacedpitHeading:'SoftDataAPI/get-payment-receipt-heading-by-id',
 deletePaymentReceiptHeading:'SoftDataAPI/delete-payment-receipt-heading',

 getPaymentReciptVoucherCompanyId:'SoftDataAPI/get-payment-receipt-by-company',
 addEditPaymentReceipt:'SoftDataAPI/add-edit-payment-receipt',
 getPayentById:'SoftDataAPI/get-payment-receipt-by-id',
 deletePayment:'SoftDataAPI/delete-payment-receipt',
 getDataBaseOfAccountPaymentReceipt:'SoftDataAPI/get-payment-receipt-by-account',
 deleteSaleInvoice:'SoftDataAPI/deleteSaleInvoice',
 fullLadgerDetaisls:'SoftDataAPI/paymentRecepitFullDetailsByAccount',



 //purchase Heading//
 invoiceNumberForPurchase:'SoftDataAPI/get-next-Purchaseinvoice-no',
 getPurchaaseHeadingByCompanyId:'SoftDataAPI/pourchase-heading-by-company',

 
 addEditPurchaseHeading:'SoftDataAPI/purchase-heading-add-edit',
 getPurchaseHeadingById:'SoftDataAPI/purchase-by-id',
 deletePurchaseHeadingById:'SoftDataAPI/purchase-headind-delete',

 addEditPurchase:'SoftDataAPI/add-edit-purchase',
 getPurchaseInvoiceByCompanyId:'SoftDataAPI/purchase-invoices',
 getPurchaseForUpdateById:'SoftDataAPI/get-Purchase-invoice-by-id',

 deletePurchase:'SoftDataAPI/deletePurchaseInvoice',
 purchaseInvoicePdf:'SoftDataAPI/get-purchase-invoice-For-Pdf-id',


 salePurchaseLadgerAccountBase:'SoftDataAPI/get-account-ledger',


 getDabitNoteHeading:'SoftDataAPI/dabit-sale-heading-by-company',
 addEditDabitNoteHeading:'SoftDataAPI/dabit-note-sale-heading',
 getDabitNoteHeadingById:'SoftDataAPI/dabit-by-id',
 deleteDabitNoteHeading:'SoftDataAPI/dabit-sale-headind-delete',



nextToDabitNoteHeading:'SoftDataAPI/get-next-dabit-note-no',
 addEditDabitNote:'SoftDataAPI/add-edit-DabitNoteSale',
 checkAlreadExistDabit:'SoftDataAPI/CheckDabitNoteNo',
 dabitNoteaByCompanyId:'SoftDataAPI/dabit-notes',
 dabitNoteById:'SoftDataAPI/get-DabitNote-by-id',
 deleteDabitNoteById:'SoftDataAPI/deleteDabiteNot',




 deleteCreditHeading:'SoftDataAPI/credit-purchae-headind-delete',
 addCreditNoteHeading:'SoftDataAPI/credit-note-purchase-heading',
 getCreditNoteHeadigByCompanyId:'SoftDataAPI/credit-note-purchase-heading-by-company',
 getCreditNoteById:'SoftDataAPI/creditNote-by-id',

 nextToCreditNoteHeading:'SoftDataAPI/get-next-credit-note-no',

 addEditCraditNote:'SoftDataAPI/add-edit-cradit-note-purchase',
 checkAlreadyExitCredit:'SoftDataAPI/CheckCreditNoteForPurchaseNo',
 getCraditNoteByCompanyId:'SoftDataAPI/get-cradit-note-for-purchase-by-company-id',
 getCraditNoteById:'SoftDataAPI/get-CraditNoteForPurchase-by-id',
 deleteCraditNote:'SoftDataAPI/delete-CraditNoteForPurchase',



getTypeOfJournalVoucheType:'SoftDataAPI/journalVoucherType',
 getJouralVoucherByCompanyId:'SoftDataAPI/GetVoucherByCompanyId',
 addEditJournalVoucher:'SoftDataAPI/add-edit-journal-voucher',
 getJournalVoucherById:'SoftDataAPI/GetVoucherById',
 deleteJournalVoucherById:'SoftDataAPI/DeleteVoucher',
 modifiedLedger:'SoftDataAPI/paymentRecepitAllDetails'







}