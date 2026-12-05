(function_declaration
  body: (_) @function.inside) @function.around

(method_declaration
  body: (_) @function.inside) @function.around

(function_literal
  body: (_) @function.inside) @function.around

(obj_declaration
  body: (_) @class.inside) @class.around

(trait_declaration
  body: (_) @class.inside) @class.around

(comment)+ @comment.around
