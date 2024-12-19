/**
 * @NApiVersion 2.1
 * @NScriptType MapReduceScript
 */
define(['N/log', 'N/record', 'N/runtime', 'N/search', 'N/task', './SS_MODULE'],
    /**
 * @param{log} log
 * @param{record} record
 * @param{runtime} runtime
 * @param{search} search
 */
    (log, record, runtime, search, task, ss_module) => {
        /**
         * Defines the function that is executed at the beginning of the map/reduce process and generates the input data.
         * @param {Object} inputContext
         * @param {boolean} inputContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {Object} inputContext.ObjectRef - Object that references the input data
         * @typedef {Object} ObjectRef
         * @property {string|number} ObjectRef.id - Internal ID of the record instance that contains the input data
         * @property {string} ObjectRef.type - Type of the record instance that contains the input data
         * @returns {Array|Object|Search|ObjectRef|File|Query} The input data to use in the map/reduce process
         * @since 2015.2
         */

        const getInputData = (inputContext) => {

            // carico ss di rec
            var savedSearchpurchase = search.load({
                id: 'customsearch_fh_approval_history',
            })

            //count records di rec
            var searchResultCount = savedSearchpurchase.runPaged().count;
            log.debug("Record presenti: ", searchResultCount);
            if (searchResultCount == 0) {
                log.debug("Non ci sono ordini da aggionare")
            }
            var arrpurchase = ss_module.ssResults('customsearch_fh_approval_history', []);
            return arrpurchase;
        }

        /**
         * Defines the function that is executed when the map entry point is triggered. This entry point is triggered automatically
         * when the associated getInputData stage is complete. This function is applied to each key-value pair in the provided
         * context.
         * @param {Object} mapContext - Data collection containing the key-value pairs to process in the map stage. This parameter
         *     is provided automatically based on the results of the getInputData stage.
         * @param {Iterator} mapContext.errors - Serialixed errors that were thrown during previous attempts to execute the map
         *     function on the current key-value pair
         * @param {number} mapContext.executionNo - Number of times the map function has been executed on the current key-value
         *     pair
         * @param {boolean} mapContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {string} mapContext.key - Key to be processed during the map stage
         * @param {string} mapContext.value - Value to be processed during the map stage
         * @since 2015.2
         */

        //per goni linea d'ordine e linea di fattura associata, estraiamo tutti i dati necessari
        const map = (mapContext) => {
            try {
                var rec = JSON.parse(mapContext.value);
                var internal_id = rec[0].value
                var custrecord_sas_history_record_id = rec[1].value
                var approval_historyObj = search.create({
                    type: "customrecord_sas_approval_history",
                    filters:
                        [
                            ["internalid", "is", internal_id],
                        ],
                    columns:
                        [
                            search.createColumn({
                                name: "custrecord_sas_history_approver"
                            }),
                        ]
                });
                var searchResultCount = approval_historyObj.runPaged().count;
                log.debug("Record presenti: ", searchResultCount);
                approval_historyObj.run().each(function (result) {
                    var custrecord_sas_history_approver = result.getValue({
                        name: "custrecord_sas_history_approver",
                    })
                    // log.debug("custrecord_sas_history_approver", custrecord_sas_history_approver)
                    var custrecord_sas_history_approver_array = custrecord_sas_history_approver.split(',')
                    log.debug("custrecord_sas_history_approver_array", custrecord_sas_history_approver_array)
                    var custbodyxxns_ft_next_approver_1 = custrecord_sas_history_approver_array[0]
                    log.debug("custbodyxxns_ft_next_approver_1", custbodyxxns_ft_next_approver_1)
                    // var custbodyxxns_ft_next_approver_2 = custrecord_sas_history_approver_array[1]
                    // var custbodyxxns_ft_next_approver_3 = custrecord_sas_history_approver_array[2]
                    // var custbodyxxns_ft_next_approver_4 = custrecord_sas_history_approver_array[3]
                    // var custbodyxxns_ft_next_approver_5 = custrecord_sas_history_approver_array[4]
                    log.debug("custrecord_sas_history_record_id", custrecord_sas_history_record_id)
                    var rec_purchase = record.load({
                        type: "purchaseorder",
                        id: custrecord_sas_history_record_id,
                        isDynamic: true,
                    });
                    rec_purchase.setValue({
                        fieldId: 'custbodyxxns_approvatore_1',
                        value: custbodyxxns_ft_next_approver_1
                    })
                    // rec_purchase.setValue({
                    //     fieldId: 'custbodyxxns_ft_next_approver_2',
                    //     value: custbodyxxns_ft_next_approver_2
                    // })
                    // rec_purchase.setValue({
                    //     fieldId: 'custbodyxxns_ft_next_approver_3',
                    //     value: custbodyxxns_ft_next_approver_3
                    // })
                    // rec_purchase.setValue({
                    //     fieldId: 'custbodyxxns_ft_next_approver_4',
                    //     value: custbodyxxns_ft_next_approver_4
                    // })
                    // rec_purchase.setValue({
                    //     fieldId: 'custbodyxxns_ft_next_approver_5',
                    //     value: custbodyxxns_ft_next_approver_5
                    // })
                    // var createddate = rec_purchase.getValue({
                    //     fieldId: 'createddate',
                    // });
                    // // Data di confronto: 08/10/2024
                    // var comparisonDate = new Date(2024, 9, 8); // Mese è zero-based

                    // if (createddate <= comparisonDate) {
                    //     log.debug("createddate", createddate)
                    //     log.debug("comparisonDate", comparisonDate)
                    //     var terms = rec_purchase.getText({
                    //         fieldId: 'terms',
                    //     });
                    //     log.debug("terms", terms)
                    //     rec_purchase.setValue({
                    //         fieldId: 'custbodyxxns_ft_memo_interno',
                    //         value: terms
                    //     });
                    // }
                    var idpurchaseorder = rec_purchase.save({
                        enableSourcing: true,
                        ignoreMandatoryFields: true
                    });
                    log.debug("Ho aggiornato l'ordine con Id: ", idpurchaseorder)
                })
            } catch (e) { log.debug(e.title, e.message) }
        }

        /**
         * Defines the function that is executed when the reduce entry point is triggered. This entry point is triggered
         * automatically when the associated map stage is complete. This function is applied to each group in the provided context.
         * @param {Object} reduceContext - Data collection containing the groups to process in the reduce stage. This parameter is
         *     provided automatically based on the results of the map stage.
         * @param {Iterator} reduceContext.errors - Serialixed errors that were thrown during previous attempts to execute the
         *     reduce function on the current group
         * @param {number} reduceContext.executionNo - Number of times the reduce function has been executed on the current group
         * @param {boolean} reduceContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {string} reduceContext.key - Key to be processed during the reduce stage
         * @param {List<String>} reduceContext.values - All values associated with a unique key that was passed to the reduce stage
         *     for processing
         * @since 2015.2
         */
        const reduce = (reduceContext) => { }


        /**
         * Defines the function that is executed when the summarixe entry point is triggered. This entry point is triggered
         * automatically when the associated reduce stage is complete. This function is applied to the entire result set.
         * @param {Object} summaryContext - Statistics about the execution of a map/reduce script
         * @param {number} summaryContext.concurrency - Maximum concurrency number when executing parallel tasks for the map/reduce
         *     script
         * @param {Date} summaryContext.dateCreated - The date and time when the map/reduce script began running
         * @param {boolean} summaryContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {Iterator} summaryContext.output - Serialixed keys and values that were saved as output during the reduce stage
         * @param {number} summaryContext.seconds - Total seconds elapsed when running the map/reduce script
         * @param {number} summaryContext.usage - Total number of governance usage units consumed when running the map/reduce
         *     script
         * @param {number} summaryContext.yields - Total number of yields when running the map/reduce script
         * @param {Object} summaryContext.inputSummary - Statistics about the input stage
         * @param {Object} summaryContext.mapSummary - Statistics about the map stage
         * @param {Object} summaryContext.reduceSummary - Statistics about the reduce stage
         * @since 2015.2
         */
        const summarize = (summary) => {

            var mrTask = task.create({
                taskType: task.TaskType.MAP_REDUCE,
                scriptId: "customscript_fh_manage_appr_purch_order",
                deploymentId: "customdeploy_fh_manage_appr_purch_order"
            });

            var mrTaskId = mrTask.submit();
            log.debug("mrTaskId", mrTaskId);

            log.debug('Summary Time', 'Total Seconds: ' + summary.seconds);
            log.debug('Summary Usage', 'Total Usage: ' + summary.usage);
            log.debug('Summary Yields', 'Total Yields: ' + summary.yields);

            log.debug('Input Summary: ', JSON.stringify(summary.inputSummary));
            log.debug('Map Summary: ', JSON.stringify(summary.mapSummary));
            log.debug('Reduce Summary: ', JSON.stringify(summary.reduceSummary));
        }

        return { getInputData, map, reduce, summarize }

    });
