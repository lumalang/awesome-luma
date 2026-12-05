; Luma highlights. When two patterns capture the same node, the later one
; wins (as in Zed), so the general patterns come first.

(identifier) @variable

((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9_]+$"))

(comment) @comment

; Literals
(string) @string
(escape_sequence) @string.escape
(interpolation
  "${" @punctuation.special
  "}" @punctuation.special)
(integer) @number
(float) @number

((identifier) @boolean
  (#any-of? @boolean "true" "false"))
((identifier) @constant.builtin
  (#any-of? @constant.builtin "nil" "null"))
((identifier) @variable.special
  (#eq? @variable.special "self"))

; Types
(type_identifier) @type
((type_identifier) @type.builtin
  (#any-of? @type.builtin
    "int" "byte" "bool" "str" "float" "error" "file" "json" "date" "time"
    "datetime" "buffer" "tcp" "handle" "folder" "process" "vec" "http" "grpc"
    "db" "html" "udp"))
(qualified_type module: (identifier) @namespace)
(match_case
  pattern: (identifier) @type
  (#match? @type "^[A-Z]"))
(import_declaration alias: (identifier) @namespace)

; Fields
(field_expression field: (identifier) @property)
(field_declaration name: (identifier) @property)
(field_value name: (identifier) @property)

; Functions
(function_declaration name: (identifier) @function)
(method_declaration name: (identifier) @function.method)
(trait_method name: (identifier) @function.method)
(parameter name: (identifier) @variable.parameter)
(lambda_parameter name: (identifier) @variable.parameter)
(call_expression function: (identifier) @function)
(call_expression
  function: (field_expression field: (identifier) @function.method))
(walk_statement method: (identifier) @function.method)
((call_expression function: (identifier) @function.builtin)
  (#any-of? @function.builtin
    "print" "len" "remove" "has" "union" "intersect" "diff" "prompt" "flag"
    "free" "convert" "wait" "spawn" "fill" "schema" "file" "folder" "error"
    "buffer" "http" "tcp" "date" "time" "datetime" "html"))

; Keywords
[
  "if" "else" "while" "match" "try" "throw" "return" "defer" "assert"
  (skip_statement) (stop_statement)
] @keyword.control

[ "fn" "obj" "trait" ] @keyword
[ "import" "as" ] @keyword.import
[ (pub) (lock) ] @keyword.modifier
"is" @keyword.operator

; Operators and punctuation
[
  "=" "==" "!=" "<" "<=" ">" ">=" "&&" "||" "!" "+" "-" "*" "/" "%"
  "&" "|" "^" "<<" ">>" "??" "=>" ".." "?"
] @operator

[ "(" ")" "[" "]" "{" "}" ] @punctuation.bracket
[ "," "." ":" ] @punctuation.delimiter
