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
         * @param {string} scriptContext.type - Trigger type; use values from the scriptContext.UserEventType enum
         * @param {Form} scriptContext.form - Current Form
         * @param {ServletRequest} scriptContext.request - HTTP request inFormation sent from the browser for a client action only.
         * @since 2015.2
         */

        //funzione per gestire l'enable e la disable dei bottoni
        // function enableDisableButtons(form, status) {
        // }


        const beforeLoad = (scriptContext) => { };

        /**
         * Defines the function definition that is executed before record is submitted.
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {Record} scriptContext.oldRecord - Old record
         * @param {string} scriptContext.type - Trigger type; use values from the scriptContext.UserEventType enum
         * @since 2015.2
         */
        const beforeSubmit = (scriptContext) => {
            if (scriptContext.type === scriptContext.UserEventType.EDIT && scriptContext.newRecord.type === record.Type.ACCOUNT) {
                var destination_account_old = scriptContext.oldRecord.getValue("custrecord_xxns_destination_account")
                // log.debug("destination_account_old", destination_account_old)
                var destination_account_new = scriptContext.newRecord.getValue("custrecord_xxns_destination_account")
                // log.debug("destination_account_new", destination_account_new)
                var subsidiary_old = scriptContext.oldRecord.getValue("subsidiary")
                // var subsidiary_old_split = subsidiary_old.split(',')
                // log.debug("subsidiary_old", subsidiary_old)
                var subsidiary_new = scriptContext.newRecord.getValue("subsidiary")
                // log.debug("subsidiary_new", subsidiary_new)
                function Check_subsidiary_include_new(subsidiary_new, subsidiary_old) {
                    return subsidiary_new.every(elemento => subsidiary_old.includes(elemento));
                }
                function Check_subsidiary_include_old(subsidiary_old, subsidiary_new) {
                    return subsidiary_old.every(elemento => subsidiary_new.includes(elemento));
                }
                // log.debug("Check_subsidiary_include_new", Check_subsidiary_include_new(subsidiary_new, subsidiary_old));
                // log.debug("Check_subsidiary_include_old", Check_subsidiary_include_old(subsidiary_old, subsidiary_new));
                if (Check_subsidiary_include_new(subsidiary_new, subsidiary_old) != true || Check_subsidiary_include_old(subsidiary_old, subsidiary_new) != true || destination_account_old != destination_account_new) {
                    var currentRecord = scriptContext.newRecord
                    // log.debug("currentRecord", currentRecord)
                    currentRecord.setValue({
                        fieldId: 'custrecord_xxns_flag_sync_account',
                        value: true
                    });
                }
            }
        };

        /**
         * Defines the function definition that is executed after record is submitted.
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {Record} scriptContext.oldRecord - Old record
         * @param {string} scriptContext.type - Trigger type; use values from the scriptContext.UserEventType enum
         * @since 2015.2
         */
        const afterSubmit = (scriptContext) => {
            try {
                log.debug("scriptContext.type", scriptContext.type)
                log.debug("scriptContext.newRecord.type", scriptContext.newRecord.type)
                // Check if the record is a newly created Customer record
                if (scriptContext.type === scriptContext.UserEventType.CREATE && scriptContext.newRecord.type === record.Type.ACCOUNT) {
                    var internalid_account = scriptContext.newRecord.getValue("id")
                    var mrTask = task.create({
                        taskType: task.TaskType.MAP_REDUCE,
                        scriptId: "customscript_xxns_mr_create_account_map",
                        deploymentId: "customdeploy_xxns_mr_create_account_map"
                    });
                    //add batch id to map reduce params
                    mrTask.params = { "custscript_xxns_internal_id_account": internalid_account };
                    // Submit the map/reduce task
                    var mrTaskId = mrTask.submit();
                    log.debug("mrTaskId", mrTaskId);
                }
                else if (scriptContext.type === scriptContext.UserEventType.EDIT && scriptContext.newRecord.type === record.Type.ACCOUNT) {
                    var internalid_account = scriptContext.newRecord.getValue("id")
                    var destination_account_old = scriptContext.oldRecord.getValue("custrecord_xxns_destination_account")
                    // log.debug("destination_account_old", destination_account_old)
                    var destination_account_new = scriptContext.newRecord.getValue("custrecord_xxns_destination_account")
                    // log.debug("destination_account_new", destination_account_new)
                    var subsidiary_old = scriptContext.oldRecord.getValue("subsidiary")
                    // var subsidiary_old_split = subsidiary_old.split(',')
                    log.debug("subsidiary_old", subsidiary_old)
                    var subsidiary_new = scriptContext.newRecord.getValue("subsidiary")
                    log.debug("subsidiary_new", subsidiary_new)
                    function Check_subsidiary_include_new(subsidiary_new, subsidiary_old) {
                        return subsidiary_new.every(elemento => subsidiary_old.includes(elemento));
                    }
                    function Check_subsidiary_include_old(subsidiary_old, subsidiary_new) {
                        return subsidiary_old.every(elemento => subsidiary_new.includes(elemento));
                    }
                    // log.debug("Check_subsidiary_include_new", Check_subsidiary_include_new(subsidiary_new, subsidiary_old));
                    // log.debug("Check_subsidiary_include_old", Check_subsidiary_include_old(subsidiary_old, subsidiary_new));
                    // var accttype = scriptContext.newRecord.getText("accttype")
                    // var type_item_account = [
                    //     "Other Asset"
                    // ]
                    if (Check_subsidiary_include_new(subsidiary_new, subsidiary_old) != true || Check_subsidiary_include_old(subsidiary_old, subsidiary_new) != true) {
                        var mrTask = task.create({
                            taskType: task.TaskType.MAP_REDUCE,
                            scriptId: "customscript_xxns_delete_account_mapping",
                            deploymentId: "customdeploy_xxns_delete_account_mapping"
                        });
                        //add batch id to map reduce params
                        mrTask.params = {
                            "custscript_xxns_internal_id_modify": internalid_account
                        };
                        // Submit the map/reduce task
                        var mrTaskId = mrTask.submit();
                        log.debug("mrTaskId", mrTaskId);
                    }
                    else if (destination_account_old != destination_account_new) {
                        var mrTask = task.create({
                            taskType: task.TaskType.MAP_REDUCE,
                            scriptId: "customscript_xxns_mr_create_journal_acct",
                            deploymentId: "customdeploy_xxns_mr_create_journal_acct"
                        });
                        //add batch id to map reduce params
                        mrTask.params = {
                            "custscript_xxns_conto_principale": internalid_account,
                            "custscript_xxns_conto_precedente": destination_account_old,
                            "custscript_xxns_conto_attuale": destination_account_new
                        };
                        // Submit the map/reduce task
                        var mrTaskId = mrTask.submit();
                        log.debug("mrTaskId", mrTaskId);
                    }
                    else {
                        return true
                    }
                }
            } catch (e) {
                log.error('Error Creating Task', e);
            }
        };

        return { afterSubmit, beforeSubmit };
    });