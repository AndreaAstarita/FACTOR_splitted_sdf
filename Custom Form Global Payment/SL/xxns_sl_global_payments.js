/**
 *   @NApiVersion 2.1
 *   @NScriptType Suitelet
 *   @NModuleScope Public
 */
define(["N/plugin"], function (plugin) {
    function onRequest(context) {
        try {
            var impls = plugin.findImplementations({
                type: 'customscript_17239_ep_api_plugin'
            });

            log.debug('impls', impls)

            var epPlugin = plugin.loadImplementation({
                type: "customscript_17239_ep_api_plugin", //this is same ID which noted
                implementation: "default",
            });
            var epPaymentSelectionForm = epPlugin.getEPForm();
            // log.debug("epPaymentSelectionForm", epPaymentSelectionForm)
            epPaymentSelectionForm.setPaymentType('EFT');
            // log.debug("epPaymentSelectionForm.setPaymentType", epPaymentSelectionForm.setPaymentType)
            epPaymentSelectionForm.setGlobalPayment(true);


            // epPaymentSelectionForm.AddColumn('value', 'Document nr', 'custbody_nexil_doc_number');
            epPaymentSelectionForm.AddColumn('text', 'Vendor Bill Number', 'custbody_nexil_numb_vendorbillrefnum', false, 'normal');
            epPaymentSelectionForm.AddColumn('date', 'Vendor Bill Date', 'custbody_nexil_numb_vendorbillrefdate', false, 'normal');
            epPaymentSelectionForm.AddFilter(false, 'custbody_nexil_numb_vendorbillrefnum', 'text', 'Vendor Bill Number Filter', 'normal', '', '', 'custbody_nexil_numb_vendorbillrefnum', '')
            epPaymentSelectionForm.AddFilter(false, 'custbody_nexil_numb_vendorbillrefdate', 'date', 'Vendor Bill Date Filter', 'normal', '', '', 'custbody_nexil_numb_vendorbillrefdate', '')
            // epPaymentSelectionForm.RemoveFilter('custpage_2663_vendor');
            // epPaymentSelectionForm.RemoveField('custpage_2663_payment_ref');
            epPaymentSelectionForm.BuildUI(context);
            var form = epPaymentSelectionForm.GetForm();
            context.response.writePage(form);

        } catch (e) {
            log.error("error in loading", e)
        }
    }

    return {
        onRequest: onRequest,
    };
});
