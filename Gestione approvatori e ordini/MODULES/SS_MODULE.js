define(["N/search"], function (search) {
  function ssResults(SavedSearch, dynamicFilters) {
    var itemSearchObj = search.load({
      id: SavedSearch,
    });

    if (dynamicFilters[0]) {
      itemSearchObj.filters = itemSearchObj.filters.concat(dynamicFilters);
    }
    var arrItems = [];
    // [{a : 'b'},{c : 'd'}];

    var searchResultCount = itemSearchObj.runPaged().count;
    log.debug("itemSearchObj result count", searchResultCount);

    var resultSet = itemSearchObj.run();

    // now take the first portion of data.
    var currentRange = resultSet.getRange({
      start: 0,
      end: 1000,
    });

    var i = 0; // iterator for all search results
    var j = 0; // iterator for current result range 0..999

    while (j < currentRange.length) {
      // take the result row
      var result = currentRange[j];
      // and use it like this....
      var objRow = [];
      var k = 0;
      //indice per le formule: 
      var fIndex = {
        formulanumeric: 0,
        formulatext: 0,
        formulacurrency: 0,
        formuladate: 0,
        formuladatetime: 0,
        formulapercent: 0
      };
      var gIndex = {
        MAX: 0,
        MIN: 0,
        GROUP: 0,
        COUNT: 0,
        AVARAGE: 0,
        SUM: 0
      };
      for (var k = 0; k < resultSet.columns.length; k++) {
        var colName = resultSet.columns[k].name;
        var colLabel = resultSet.columns[k].label;
        var colJoin = resultSet.columns[k].join;
        var colGroup = resultSet.columns[k].summary;
        // Se la colonna contiene una formula:
        if (colName.includes('formula')) {
          // Ciclo su tutti i tipi di formula:
          for (var i = 0; i < Object.keys(fIndex).length; i++) {
            var chiave = Object.keys(fIndex)[i];
            if (colName === chiave) {
              colName = (fIndex[chiave] === 0 ? chiave : (chiave + '_' + fIndex[chiave]));
              // Se ho un raggruppamento oppure no:
              if (colGroup) {
                // Faccio lo stesso che ho fatto per le formule, 
                // perchè se ho un raggruppamento diverso la numerazione deve ripartire da 0 e quindi non devo mettere "_" seguito dal numero
                for (var j = 0; j < Object.keys(gIndex).length; j++) {
                  var chiaveG = Object.keys(gIndex)[j];
                  if (colGroup === chiaveG) {
                    // Attenzione: anche in questo caso se l'indice è a 0 non deve essere aggiungo:
                    colName = colGroup + '(' + colName.split('_')[0] + ((fIndex[chiave] === 0 || gIndex[chiaveG] ===0) ? ')' : ')_' + Math.min(fIndex[chiave], gIndex[chiaveG])); // Prendo il minimo valore tra i 2
                    var colValue = result.getAllValues()[colName];
                    var colText = colValue; // Nel caso di formule, il testo è uguale al valore, perchè non vengono riportati gli ID dei campi lista
                    log.debug("fIndex", fIndex)
                    log.debug("gIndex", gIndex)
                    log.debug("colName", colName)
                    gIndex[chiaveG] += 1;
                  }
                }
              } else {
                var colValue = result.getAllValues()[colName];
                var colText = colValue;
              }

              fIndex[chiave] += 1;
            }
          }
        } else {
          // Niente formula
          var colValue = result.getValue({ name: colName, summary: colGroup, join: colJoin });
          var colText = result.getText({ name: colName, summary: colGroup, join: colJoin }); // Necessario per riportare il testo dei campi lista.
        }

        objRow.push({
          name: colName,
          label: colLabel,
          value: colValue,
          text: colText
        });
      }
      arrItems.push(objRow);
      // finally:
      i++;
      j++;
      if (j == 1000) {
        // check if it reaches 1000
        j = 0; // reset j an reload the next portion
        currentRange = resultSet.getRange({
          start: i,
          end: i + 1000,
        });
      }
    }

    return arrItems;
  }
  return {
    ssResults: ssResults
  };
});

/*
ISTRUZIONI PER L'USO: 
ssResults(SavedSearch, dynamicFilters):
1 - ID della SavedSearch
2 - filtro aggiuntivo alla Saved Search

Esempio di utilizzo:
var originalInvoice = SS_MODULE.ssResults(ssCorrezioni, []);
for (j = 0; j < originalInvoice.length; j++){
    // Estraggo tutti gli elementi che hanno come label 'Customer ID'
    let oiCustomerId = originalInvoice[j].find(oI => oI['label'] === 'Customer ID');
}

// In alternativa faccio 2 cicli annidati per estrarre i valori.

2 - Create Filters:

var filtri = [];
var f1 = search.createFilter({
          name: 'internalid',
          operator: search.Operator.NONEOF,
          values: '35415295'
      });
  filtri.push(f1);
  filters.push(["custrecord_nexil_entity.type", "anyof", "CustJob"])

  var arrConFiltri = ssResults('customsearch_reso_gratuito', filtri);
  
*/