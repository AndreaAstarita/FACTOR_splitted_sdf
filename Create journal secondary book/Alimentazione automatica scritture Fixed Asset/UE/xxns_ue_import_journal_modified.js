//create a button with a function from cs script
/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 */
define([
    "N/currentRecord",
    "N/log",
    "N/record",
    "N/ui/serverWidget",
    "N/file",
    "N/task",
    "N/runtime",
    "N/ui/message",
], /**
   * @param{currentRecord} currentRecord
   * @param{log} log
   * @param{record} record
   * @param{serverWidget} serverWidget
   * @param{file} file
   * @param{task} task
   * @param{runtime} runtime
   */ (currentRecord, log, record, serverWidget, file, task, runtime, message) => {
        /**
         * Defines the function definition that is executed before record is loaded.
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {string} scriptContext.type - Trigger type; use values from the context.UserEventType enum
         * @param {Form} scriptContext.form - Current Form
         * @param {ServletRequest} scriptContext.request - HTTP request inFormation sent from the browser for a client action only.
         * @since 2015.2
         */

        //funzione che aggiunge i bottoni
        function addButtons(form) {
            // log.debug("scriptContext.Form",scriptContext.form)
            form.clientScriptModulePath = "./xxns_cs_import_journal_modified.js"
            // form.addButton({
            //     id: "custpage_import_journal_modified",
            //     label: "Sincronizza secondary book FAM",
            //     functionName: "import_journal_modified()",
            // });
            log.debug("Button Added");
        }

        //funzione per gestire l'enable e la disable dei bottoni
        // function enableDisableButtons(form, status) {
        // }


        const beforeLoad = (scriptContext) => {
            var form = scriptContext.form
            var scriptContext_newRecord = scriptContext.newRecord
            var book_specific = scriptContext_newRecord.getValue("isbookspecific")
            var accountingbook = scriptContext_newRecord.getValue("accountingbook")
            // log.debug("book_specific", book_specific)
            if (scriptContext.type == scriptContext.UserEventType.VIEW) {
                log.debug("view record");
                log.debug("scriptContext", scriptContext)
                if (book_specific === "T" && accountingbook === "1") {
                    // addButtons(form);
                }
            }
        };

        /**
         * Defines the function definition that is executed before record is submitted.
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {Record} scriptContext.oldRecord - Old record
         * @param {string} scriptContext.type - Trigger type; use values from the context.UserEventType enum
         * @since 2015.2
         */
        const beforeSubmit = (scriptContext) => { };

        /**
         * Defines the function definition that is executed after record is submitted.
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {Record} scriptContext.oldRecord - Old record
         * @param {string} scriptContext.type - Trigger type; use values from the context.UserEventType enum
         * @since 2015.2
         */
        const afterSubmit = (scriptContext) => { };

        return { beforeLoad };
    });