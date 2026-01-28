/**
 * @NApiVersion 2.1
 * @NScriptType MapReduceScript
 */
define(['N/log', 'N/task', 'N/record', 'N/runtime', 'N/search', './SS_MODULE_V4', 'N/email'],
    /**
   * @param{log} log
   * @param{record} record
   * @param{runtime} runtime
   * @param{search} search
   * @param{task} task
   */
    (log, task, record, runtime, search, SS_MODULE_V4, email) => {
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

            var scriptObj = runtime.getCurrentScript();

            var internal_id_account = JSON.parse(scriptObj.getParameter({
                name: "custscript_internal_id_item_mapping"
            }));

            log.debug("internal_id_account", internal_id_account)

            var savedSearchAccount = search.load({
                id: 'customsearch_xxns_create_item_mapping',
            })

            // // creazione filtri sulla ss di testata
            var filters = savedSearchAccount.filters;

            filters.push(
                search.createFilter({
                    name: 'internalid',
                    operator: 'anyof',
                    values: internal_id_account
                })
            )

            savedSearchAccount.filters = filters;

            // //count records di testata
            var searchResultCount = savedSearchAccount.runPaged().count;
            // log.debug("Record presenti: ", searchResultCount);
            if (searchResultCount == 0) {
                log.debug("Non sono presenti nuovi dati nella saved search")
            }

            var arr_account = SS_MODULE_V4.ssResults('customsearch_xxns_create_item_mapping', filters);

            return arr_account;
        }

        /**
         * Defines the function that is executed when the map entry point is triggered. This entry point is triggered automatically
         * when the associated getInputData stage is complete. This function is applied to each key-value pair in the provided
         * context.
         * @param {Object} mapContext - Data collection containing the key-value pairs to process in the map stage. This parameter
         *     is provided automatically based on the results of the getInputData stage.
         * @param {Iterator} mapContext.errors - Serialized errors that were thrown during previous attempts to execute the map
         *     function on the current key-value pair
         * @param {number} mapContext.executionNo - Number of times the map function has been executed on the current key-value
         *     pair
         * @param {boolean} mapContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {string} mapContext.key - Key to be processed during the map stage
         * @param {string} mapContext.value - Value to be processed during the map stage
         * @since 2015.2
         */


        const map = (mapContext) => {
            try {

                var account = JSON.parse(mapContext.value);
                // log.debug("account", account);
                var type_item_account_mapping = {
                    // "OthCurrAsset": "ASSET",
                    // "FixedAsset": "ASSET",
                    // "OthAsset": "ASSET",
                    "Income": "INCOME",
                    "OthIncome": "INCOME",
                    "Expense": "EXPENSE",
                    "OthExpense": "EXPENSE",
                    "DeferRevenue": "DEFERREDREVENUE"
                };
                // var account_type = account[3].value[0].text

                var rec_account_mapping = record.create({
                    type: "itemaccountmapping",
                    isDynamic: true
                });

                var date_string = '2024-01-02'
                var date = new Date(date_string);
                // log.debug("date", date)

                rec_account_mapping.setValue({
                    fieldId: "effectivedate",
                    value: date
                })

                rec_account_mapping.setValue({
                    fieldId: "accountingbook",
                    value: 2
                })

                rec_account_mapping.setValue({
                    fieldId: 'itemaccount',
                    value: type_item_account_mapping[account[3].value[0].value]
                })

                for (var z = 0; z < account.length; z++) {
                    // log.debug("account[z].label", account[z].label)
                    // log.debug("account[z].value", account[z].value)
                    // if (account[z].label === 'subsidiary') {
                    //     log.debug("sono dentro la subsidiary")
                    //     rec_account_mapping.setText({
                    //         fieldId: 'subsidiary',
                    //         Text: account[z].value
                    //     });
                    // }
                    // else {
                    if (account[z].value[0].value != '- None -') {
                        rec_account_mapping.setValue({
                            fieldId: account[z].label,
                            value: account[z].value[0].value
                        });
                    }
                }
                // rec_account_mapping.setValue({
                //     fieldId: "destinationaccount",
                //     value: 460
                // })
                // }
                var idAccountMapping = rec_account_mapping.save({
                    enableSourcing: true,
                    ignoreMandatoryFields: true
                });
                log.debug("Ho creato l'account Mapping: ", idAccountMapping)
                // var type_item_account = [
                //     "Other Asset"
                // ]
                // var account_type = account[3].value[0].text
                // log.debug("account[3].value", account[3].value[0].text)
                if (idAccountMapping != null) {
                    var scriptObj = runtime.getCurrentScript();

                    var internal_id_account = JSON.parse(scriptObj.getParameter({
                        name: "custscript_internal_id_item_mapping"
                    }));
                    var rec_account = record.load({
                        type: "account",
                        id: internal_id_account,
                        isDynamic: true,
                    });
                    rec_account.setValue({
                        fieldId: "custrecord_xxns_flag_sync_account",
                        value: false
                    });
                    var rec_account_save = rec_account.save({
                        enableSourcing: true,
                        ignoreMandatoryFields: true
                    });
                }
            } catch (e) { log.debug(e.title, e.message) }
        }

        /**
         * Defines the function that is executed when the reduce entry point is triggered. This entry point is triggered
         * automatically when the associated map stage is complete. This function is applied to each group in the provided context.
         * @param {Object} reduceContext - Data collection containing the groups to process in the reduce stage. This parameter is
         *     provided automatically based on the results of the map stage.
         * @param {Iterator} reduceContext.errors - Serialized errors that were thrown during previous attempts to execute the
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
         * Defines the function that is executed when the summarize entry point is triggered. This entry point is triggered
         * automatically when the associated reduce stage is complete. This function is applied to the entire result set.
         * @param {Object} summaryContext - Statistics about the execution of a map/reduce script
         * @param {number} summaryContext.concurrency - Maximum concurrency number when executing parallel tasks for the map/reduce
         *     script
         * @param {Date} summaryContext.dateCreated - The date and time when the map/reduce script began running
         * @param {boolean} summaryContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {Iterator} summaryContext.output - Serialized keys and values that were saved as output during the reduce stage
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

            log.debug('Summary Time', 'Total Seconds: ' + summary.seconds);
            log.debug('Summary Usage', 'Total Usage: ' + summary.usage);
            log.debug('Summary Yields', 'Total Yields: ' + summary.yields);

            log.debug('Input Summary: ', JSON.stringify(summary.inputSummary));
            log.debug('Map Summary: ', JSON.stringify(summary.mapSummary));
            log.debug('Reduce Summary: ', JSON.stringify(summary.reduceSummary));
        }

        return { getInputData, map, reduce, summarize }

    });
