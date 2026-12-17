// ESLint: i file in js/ sono script classici che condividono lo scope globale (caricati in ordine da index.html),
// quindi no-undef e no-unused-vars non possono vedere le dipendenze tra file e restano spenti.
const js=require('@eslint/js');const globals=require('globals');
module.exports=[
 {files:['js/**/*.js'],languageOptions:{ecmaVersion:2023,sourceType:'script',globals:{...globals.browser,claude:'readonly'}},
  rules:{...js.configs.recommended.rules,'no-undef':'off','no-unused-vars':'off','no-empty':['error',{allowEmptyCatch:true}],'no-cond-assign':['error','except-parens'],
   'no-implicit-globals':'off','no-new-func':'off','eqeqeq':['warn','smart'],'no-useless-escape':'warn'}},
 // motore della Finanza: ridefinisce funzioni a strati (render = function(){ _render(); … }) per scelta di progetto
 {files:['js/features/finanza/engine.js'],rules:{'no-func-assign':'off','no-empty':'warn','no-redeclare':'off'}},
 {files:['tools/**/*.js','test/**/*.js','eslint.config.js'],languageOptions:{ecmaVersion:2023,sourceType:'commonjs',globals:{...globals.node,...globals.browser}},
  rules:{...js.configs.recommended.rules,'no-undef':'off','no-empty':['error',{allowEmptyCatch:true}]}}];
