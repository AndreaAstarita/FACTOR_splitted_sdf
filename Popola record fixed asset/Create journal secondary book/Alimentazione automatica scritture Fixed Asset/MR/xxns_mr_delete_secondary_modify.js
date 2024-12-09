/**
 * @NApiVersion 2.1
 * @NScriptType MapReduceScript
 */
define(['N/log', 'N/task', 'N/record', 'N/runtime', 'N/search', './SS_MODULE'],
    /**
   * @param{log} log
   * @param{record} record
   * @param{runtime} runtime
   * @param{search} search
   * @param{task} task
   */
    (log, task, record, runtime, search, SS_MODULE) => {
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

            // var scriptObj = runtime.getCurrentScript();

            // var type = scriptObj.getParameter({
            //     name: "custscript_xxns_type"
            // });
            // var id_saved_search = ""
            // if (type === "modify") {
            // id_saved_search = "customsearch_cancel_journal_modification"
            // log.debug("id_saved_search", id_saved_search)
            //     var internal_id = JSON.parse(scriptObj.getParameter({
            //         name: "custscript_xxns_internal_id_mod_journal"
            //     }));
            //     log.debug("internal_id", internal_id)

            //     var savedSearchdelete_modify = search.load({
            //         id: "customsearch_cancel_journal_modification",
            //     })
            //     log.debug("customsearch_cancel_journal_modification")

            //     var filters_modify = savedSearchdelete_modify.filters;
            //     filters_modify.push(
            //         search.createFilter({
            //             name: 'internalid',
            //             operator: 'anyof',
            //             values: internal_id
            //         })
            //     )
            //     savedSearchdelete_modify.filters = filters_modify;
            //     log.debug("filters_modify", filters_modify)

            //     //count records di testata
            //     var searchResultCount = savedSearchdelete_modify.runPaged().count;
            //     log.debug("Record presenti: ", searchResultCount);
            //     if (searchResultCount == 0) {
            //         log.debug("Non sono presenti nuovi dati in staging")
            //     }
            //     var arrdelete_modify = SS_MODULE.ssResults("customsearch_cancel_journal_modification", filters_modify);
            //     return arrdelete_modify;
            // }
            // else {
            // id_saved_search = "customsearch_xxns_delete_secondary_book"
            var savedSearchdelete = search.load({
                id: "customsearch_cancel_journal_modification",
            })
            log.debug("customsearch_cancel_journal_modification")
            var filters = savedSearchdelete.filters;

            //count records di testata
            var searchResultCount = savedSearchdelete.runPaged().count;
            log.debug("Record presenti: ", searchResultCount);
            if (searchResultCount == 0) {
                log.debug("Non sono presenti nuovi dati in staging")
            }
            // }
            var arrdelete = SS_MODULE.ssResults("customsearch_cancel_journal_modification", filters);
            return arrdelete;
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
                // var scriptObj = runtime.getCurrentScript();
                // var type_map = scriptObj.getParameter({
                //     name: "custscript_xxns_type"
                // });
                // if (type_map === "modify") {
                //     var rec_delete = JSON.parse(mapContext.value);
                //     var id_delete = rec_delete[0].value
                //     var journal_delete_SearchObj = search.create({
                //         type: "journalentry",
                //         filters:
                //             [
                //                 ["internalid", "anyof", id_delete]
                //             ],
                //         columns:
                //             [
                //                 search.createColumn({
                //                     name: "custbody_xxns_rif_sec_book"
                //                 })
                //             ]
                //     });
                //     journal_delete_SearchObj.run().each(function (result) {
                //         var internal_id_secondary = result.getValue({
                //             name: "custbody_xxns_rif_sec_book",
                //         })
                //         id_delete = internal_id_secondary
                //         log.debug("id_delete_modify", id_delete)
                //         log.debug({
                //             title: 'Deleted Journal IDs',
                //             details: id_delete
                //         });
                //     })
                //     record.delete({
                //         type: "journalentry",
                //         id: id_delete
                //     });
                //     // Log the array of invoice internal IDs that were deleted
                // }
                // else {
                var rec_delete = JSON.parse(mapContext.value);
                var id_delete = rec_delete[0].value
                var journal_secondary_SearchObj = search.create({
                    type: "journalentry",
                    filters:
                        [
                            ["internalid", "anyof", id_delete]
                        ],
                    columns:
                        [
                            search.createColumn({
                                name: "custbody_xxns_rif_sec_book"
                            })
                        ]
                });
                journal_secondary_SearchObj.run().each(function (result) {
                    var internal_id_secondary = result.getValue({
                        name: "custbody_xxns_rif_sec_book",
                    })
                    var id_secondary = internal_id_secondary
                    log.debug("id_secondary", id_secondary)
                    // if (id_primary != "") {
                    //     var recprimary = record.load({
                    //         type: 'journalentry',
                    //         id: id_primary,
                    //         isDynamic: true,
                    //     });
                    //     recprimary.setValue({
                    //         fieldId: 'custbody_xxns_flag_sincronizzazione',
                    //         value: false
                    //     })
                    // }
                    record.delete({
                        type: "journalentry",
                        id: id_secondary
                    });
                    log.debug({
                        title: 'Deleted Journal IDs',
                        details: id_secondary
                    });
                })
                // record.delete({
                //     type: "journalentry",
                //     id: id_secondary
                // });


                // Log the array of invoice internal IDs that were deleted
                // log.debug({
                //     title: 'Deleted Journal IDs',
                //     details: id_secondary
                // });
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
            // var scriptObj = runtime.getCurrentScript();
            // var type_map = scriptObj.getParameter({
            //     name: "custscript_xxns_type"
            // });
            // if (type_map === "modify") {
            var mrTask = task.create({
                taskType: task.TaskType.MAP_REDUCE,
                scriptId: "customscript_xxns_delete_secondary_book",
                deploymentId: "customdeploy_xxns_delete_secondary_book"
            });
            // mrTask.params = {
            // "custscript_xxns_internal_id_mod_journal": JSON.stringify(requestBody.internal_id),//Change
            // "custscript_xxns_type_create": "modify",//Change
            // };
            var mrTaskId = mrTask.submit();
            log.debug("mrTaskId", mrTaskId);
            // }
        }

        return { getInputData, map, reduce, summarize }

    });
