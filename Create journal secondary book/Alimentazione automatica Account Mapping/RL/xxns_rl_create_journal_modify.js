/**
 * @NApiVersion 2.1
 * @NScriptType Restlet
 */
define(['N/log', 'N/record', 'N/recordContext', 'N/search', "N/task", "N/runtime", "N/https", "./utils"],
    /**
   * @param{log} log
   * @param{record} record
   * @param{recordContext} recordContext
   * @param{search} search
   * @param{task} task
   * @param{runtime} runtime
   */
    (log, record, recordContext, search, task, runtime, https, utils) => {
        /**
         * Defines the function that is executed when a GET request is sent to a RESTlet.
         * @param {Object} requestParams - Parameters from HTTP request URL; parameters passed as an Object (for all supported
         *     content types)
         * @returns {string | Object} HTTP response body; returns a string when request Content-Type is 'text/plain'; returns an
         *     Object when request Content-Type is 'application/json' or 'application/xml'
         * @since 2015.2
         */
        const get = (requestParams) => {

        }

        /**
         * Defines the function that is executed when a PUT request is sent to a RESTlet.
         * @param {string | Object} requestBody - The HTTP request body; request body are passed as a string when request
         *     Content-Type is 'text/plain' or parsed into an Object when request Content-Type is 'application/json' (in which case
         *     the body must be a valid JSON)
         * @returns {string | Object} HTTP response body; returns a string when request Content-Type is 'text/plain'; returns an
         *     Object when request Content-Type is 'application/json' or 'application/xml'
         * @since 2015.2
         */
        const put = (requestBody) => {

        }

        /**
         * Defines the function that is executed when a POST request is sent to a RESTlet.
         * @param {string | Object} requestBody - The HTTP request body; request body is passed as a string when request
         *     Content-Type is 'text/plain' or parsed into an Object when request Content-Type is 'application/json' (in which case
         *     the body must be a valid JSON)
         * @returns {string | Object} HTTP response body; returns a string when request Content-Type is 'text/plain'; returns an
         *     Object when request Content-Type is 'application/json' or 'application/xml'
         * @since 2015.2
         */

        const post = (requestBody) => {
            log.debug("requestBody", requestBody);
            var case_secondary_book = requestBody.case
            log.debug("case_secondary_book", case_secondary_book)
            if (case_secondary_book == 'import_journal_modified') {
                var mrTask = task.create({
                    taskType: task.TaskType.MAP_REDUCE,
                    scriptId: "customscript_xxns_mr_delete_sec_modify",
                    deploymentId: "customdeploy_xxns_mr_delete_sec_modify"
                });

                //add parameters to map reduce script
                // mrTask.params = {
                //     "custscript_xxns_internal_id_mod_journal": JSON.stringify(requestBody.internal_id),//Change
                //     "custscript_xxns_type": "modify",//Change
                // };

                var mrTaskId = mrTask.submit();
                log.debug("mrTaskId", mrTaskId);
            }
            if (case_secondary_book == 'import_journal_not_mapped') {
                var mrTask = task.create({
                    taskType: task.TaskType.MAP_REDUCE,
                    scriptId: "customscript_xxns_mr_delete_jour_not_map",
                    deploymentId: "customdeploy_xxns_mr_delete_jour_not_map"
                });

                //add parameters to map reduce script
                // mrTask.params = {
                //     "custscript_xxns_internal_id_mod_journal": JSON.stringify(requestBody.internal_id),//Change
                //     "custscript_xxns_type": "modify",//Change
                // };

                var mrTaskId = mrTask.submit();
                log.debug("mrTaskId", mrTaskId);
            }
        }

        return { get, put, post }

    });