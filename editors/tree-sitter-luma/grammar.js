/**
 * Tree-sitter grammar for Luma, written from the compiler's own lexer and
 * parser (lexer/lexer.go, parser/parser.go). It is for editors: it colours,
 * folds and outlines code; the compiler (luma lsp) does the checking.
 *
 * A line break ends a statement, except inside ( ) and [ ]: there the
 * newline token isn't expected, so it is skipped as white space, as the
 * compiler's lexer does.
 */

const PREC = {
  or: 1,
  and: 2,
  compare: 3,
  default: 4, // ??
  add: 5,
  multiply: 6,
  unary: 7,
  postfix: 8,
};

const commaSep1 = (rule) => seq(rule, repeat(seq(',', rule)));
const commaSep = (rule) => optional(commaSep1(rule));

module.exports = grammar({
  name: 'luma',

  word: ($) => $.identifier,

  extras: ($) => [$.comment, /[ \t\r\f]/, /\n/],

  conflicts: ($) => [
    // else may stand on the line after the }
    [$.if_statement],
    // if x { ... } — the block, or an obj literal x { ... }
    [$._expression, $.obj_literal],
    [$.qualified_type, $._expression],
    [$._type_name, $.qualified_type],
  ],

  supertypes: ($) => [$._statement, $._expression],

  rules: {
    source_file: ($) =>
      seq(
        repeat($._nl),
        optional(seq($._item, repeat(seq(repeat1($._nl), $._item)), repeat($._nl))),
      ),

    _item: ($) => choice($.import_declaration, $._top_statement),

    _nl: (_) => '\n',

    comment: (_) => token(seq('//', /[^\n]*/)),

    // ---------------------------------------------------------------- top

    import_declaration: ($) =>
      seq('import', field('path', $.string), optional(seq('as', field('alias', $.identifier)))),

    _top_statement: ($) =>
      choice(
        $.function_declaration,
        $.obj_declaration,
        $.trait_declaration,
        $._statement,
      ),

    pub: (_) => 'pub',
    lock: (_) => 'lock',

    function_declaration: ($) =>
      seq(
        optional($.pub),
        $._function_head,
        choice(field('body', $.block), seq('=>', repeat($._nl), field('body', $._results))),
      ),

    _function_head: ($) =>
      seq(
        'fn',
        field('name', $.identifier),
        field('parameters', $.parameters),
        optional(seq(':', field('result', choice($._type, $.tuple_type)))),
      ),

    parameters: ($) => seq('(', commaSep($.parameter), optional(','), ')'),

    parameter: ($) =>
      seq(
        field('name', $.identifier),
        ':',
        field('type', $._type),
        optional(seq('=', field('default', $._expression))),
      ),

    tuple_type: ($) => seq('(', commaSep1($._type), ')'),

    obj_declaration: ($) =>
      seq(
        optional($.pub),
        'obj',
        field('name', alias($.identifier, $.type_identifier)),
        optional(seq(':', field('traits', $.trait_list))),
        field('body', $.obj_body),
      ),

    trait_list: ($) => commaSep1($._type),

    obj_body: ($) =>
      seq(
        '{',
        repeat($._nl),
        optional(
          seq(
            choice($.field_declaration, $.method_declaration),
            repeat(seq(repeat1($._nl), choice($.field_declaration, $.method_declaration))),
            repeat($._nl),
          ),
        ),
        '}',
      ),

    field_declaration: ($) =>
      seq(
        field('name', $.identifier),
        ':',
        field('type', $._type),
        optional(seq('=', field('default', $._expression))),
      ),

    method_declaration: ($) =>
      seq($._function_head, choice(field('body', $.block), seq('=>', repeat($._nl), field('body', $._results)))),

    trait_declaration: ($) =>
      seq(
        optional($.pub),
        'trait',
        field('name', alias($.identifier, $.type_identifier)),
        field('body', $.trait_body),
      ),

    trait_body: ($) =>
      seq(
        '{',
        repeat($._nl),
        optional(
          seq(
            $.trait_method,
            repeat(seq(repeat1($._nl), $.trait_method)),
            repeat($._nl),
          ),
        ),
        '}',
      ),

    trait_method: ($) =>
      seq(
        $._function_head,
        optional(choice(field('body', $.block), seq('=>', repeat($._nl), field('body', $._results)))),
      ),

    // ------------------------------------------------------------ statements

    _statement: ($) =>
      choice(
        $.variable_declaration,
        $.multiple_assignment,
        $.assignment,
        $.if_statement,
        $.while_statement,
        $.match_statement,
        $.try_statement,
        $.walk_statement,
        $.throw_statement,
        $.return_statement,
        $.defer_statement,
        $.assert_statement,
        $.skip_statement,
        $.stop_statement,
        $.expression_statement,
      ),

    block: ($) =>
      seq(
        '{',
        repeat($._nl),
        optional(seq($._statement, repeat(seq(repeat1($._nl), $._statement)), repeat($._nl))),
        '}',
      ),

    variable_declaration: ($) =>
      seq(
        optional($.pub),
        optional($.lock),
        field('name', $.identifier),
        ':',
        field('type', $._type),
        '=',
        field('value', $._expression),
      ),

    // q: int, r: int = divide(7, 2)     _, r = divide(7, 2)
    multiple_assignment: ($) =>
      seq(
        $._target,
        repeat1(seq(',', $._target)),
        '=',
        field('value', $._expression),
      ),

    _target: ($) => choice($.typed_target, $._expression),

    typed_target: ($) => seq(field('name', $.identifier), ':', field('type', $._type)),

    assignment: ($) =>
      seq(field('left', $._expression), '=', field('right', $._expression)),

    if_statement: ($) =>
      seq(
        'if',
        field('condition', $._expression),
        field('consequence', $.block),
        optional(seq(repeat($._nl), 'else', field('alternative', choice($.if_statement, $.block)))),
      ),

    while_statement: ($) =>
      seq('while', field('condition', $._expression), field('body', $.block)),

    match_statement: ($) =>
      seq(
        'match',
        field('value', $._expression),
        '{',
        repeat($._nl),
        repeat(seq($.match_case, repeat($._nl))),
        optional(seq($.else_case, repeat($._nl))),
        '}',
      ),

    match_case: ($) =>
      seq(
        field('pattern', $._expression),
        repeat(seq(',', repeat($._nl), field('pattern', $._expression))),
        field('body', $.block),
      ),

    else_case: ($) => seq('else', field('body', $.block)),

    try_statement: ($) =>
      seq('try', field('error', $.identifier), field('body', $.block)),

    // nums.walk(n) { ... }   ages.walk(name, age) { ... }
    walk_statement: ($) =>
      seq(
        field('collection', $._expression),
        '.',
        field('method', alias('walk', $.identifier)),
        '(',
        commaSep1(field('variable', $.identifier)),
        ')',
        field('body', $.block),
      ),

    throw_statement: ($) => seq('throw', $._expression),

    return_statement: ($) => prec.right(seq('return', optional($._results))),

    _results: ($) => prec.right(commaSep1($._expression)),

    defer_statement: ($) => seq('defer', $._expression),

    assert_statement: ($) =>
      seq('assert', field('condition', $._expression), optional(seq(',', field('message', $._expression)))),

    skip_statement: (_) => 'skip',
    stop_statement: (_) => 'stop',

    expression_statement: ($) => $._expression,

    // ----------------------------------------------------------------- types

    _type: ($) =>
      choice(
        $._type_name,
        $.list_type,
        $.map_type,
        $.set_type,
        $.optional_type,
        $.function_type,
      ),

    _type_name: ($) => choice(alias($.identifier, $.type_identifier), $.qualified_type),

    qualified_type: ($) =>
      seq(field('module', $.identifier), '.', field('name', alias($.identifier, $.type_identifier))),

    list_type: ($) => seq('[', $._type, ']'),
    map_type: ($) => seq('{', field('key', $._type), ':', field('value', $._type), '}'),
    set_type: ($) => seq('{', $._type, '}'),
    optional_type: ($) => seq('?', $._type),
    function_type: ($) =>
      prec.right(seq('fn', '(', commaSep($._type), ')', optional(seq(':', field('result', $._type))))),

    // ------------------------------------------------------------ expressions

    _expression: ($) =>
      choice(
        $.identifier,
        $.integer,
        $.float,
        $.string,
        $.list,
        $.map,
        $.set,
        $.obj_literal,
        $.function_literal,
        $.parenthesized_expression,
        $.range,
        $.module_reference,
        $.call_expression,
        $.field_expression,
        $.index_expression,
        $.append_slot,
        $.unary_expression,
        $.binary_expression,
        $.is_expression,
      ),

    parenthesized_expression: ($) => seq('(', $._expression, ')'),

    range: ($) => seq('(', field('from', $._expression), '..', field('to', $._expression), ')'),

    module_reference: ($) => seq('(', 'import', field('path', $.string), ')'),

    call_expression: ($) =>
      prec(PREC.postfix, seq(field('function', $._expression), field('arguments', $.arguments))),

    arguments: ($) => seq('(', commaSep($._expression), optional(','), ')'),

    field_expression: ($) =>
      prec(
        PREC.postfix,
        seq(
          field('object', $._expression),
          '.',
          field('field', choice($.identifier, alias('skip', $.identifier))),
        ),
      ),

    index_expression: ($) =>
      prec(PREC.postfix, seq(field('object', $._expression), '[', field('index', $._expression), ']')),

    append_slot: ($) => prec(PREC.postfix, seq(field('object', $._expression), '[', ']')),

    unary_expression: ($) =>
      prec(PREC.unary, seq(field('operator', choice('-', '!')), field('operand', $._expression))),

    binary_expression: ($) => {
      const table = [
        [PREC.or, '||'],
        [PREC.and, '&&'],
        [PREC.compare, choice('==', '!=', '<', '<=', '>', '>=')],
        [PREC.add, choice('+', '-', '|', '^')],
        [PREC.multiply, choice('*', '/', '%', '&', '<<', '>>')],
      ];
      return choice(
        ...table.map(([p, op]) =>
          prec.left(p, seq(field('left', $._expression), field('operator', op), field('right', $._expression))),
        ),
        prec.right(
          PREC.default,
          seq(field('left', $._expression), field('operator', '??'), field('right', $._expression)),
        ),
      );
    },

    is_expression: ($) =>
      prec.left(PREC.compare, seq(field('value', $._expression), 'is', field('type', $._type))),

    // Point { x: 1, y: 2 }   geo.Point { ... }
    obj_literal: ($) =>
      prec.dynamic(
        -1,
        seq(
          field('type', choice(alias($.identifier, $.type_identifier), $.qualified_type)),
          '{',
          repeat(choice($._nl, ',')),
          optional(seq($.field_value, repeat(seq(repeat1(choice($._nl, ',')), $.field_value)), repeat(choice($._nl, ',')))),
          '}',
        ),
      ),

    field_value: ($) => seq(field('name', $.identifier), ':', field('value', $._expression)),

    function_literal: ($) =>
      prec.right(
        seq(
          'fn',
          field('parameters', $.lambda_parameters),
          optional(seq(':', field('result', $._type))),
          choice(field('body', $.block), seq('=>', repeat($._nl), field('body', $._expression))),
        ),
      ),

    lambda_parameters: ($) => seq('(', commaSep($.lambda_parameter), ')'),

    lambda_parameter: ($) => seq(field('name', $.identifier), optional(seq(':', field('type', $._type)))),

    list: ($) => seq('[', commaSep($._expression), optional(','), ']'),

    map: ($) =>
      seq(
        '{',
        repeat($._nl),
        optional(
          seq(
            $.pair,
            repeat(seq(repeat($._nl), ',', repeat($._nl), $.pair)),
            repeat($._nl),
            optional(seq(',', repeat($._nl))),
          ),
        ),
        '}',
      ),

    pair: ($) => seq(field('key', $._expression), ':', field('value', $._expression)),

    set: ($) =>
      seq(
        '{',
        repeat($._nl),
        $._expression,
        repeat(seq(repeat($._nl), ',', repeat($._nl), $._expression)),
        repeat($._nl),
        optional(seq(',', repeat($._nl))),
        '}',
      ),

    identifier: (_) => /[A-Za-z_][A-Za-z0-9_]*/,

    integer: (_) => token(choice(/0[xX][0-9a-fA-F]+/, /[0-9]+/)),

    float: (_) => token(choice(/[0-9]+\.[0-9]+([eE][+-]?[0-9]+)?/, /[0-9]+[eE][+-]?[0-9]+/)),

    string: ($) =>
      seq(
        '"',
        repeat(choice($.string_content, $.escape_sequence, $.interpolation, alias(token.immediate('$'), $.string_content))),
        token.immediate('"'),
      ),

    string_content: (_) => token.immediate(prec(1, /[^"\\$\n]+/)),

    escape_sequence: (_) => token.immediate(/\\[nrt0e"\\$]/),

    interpolation: ($) => seq(token.immediate('${'), $._expression, '}'),
  },
});
