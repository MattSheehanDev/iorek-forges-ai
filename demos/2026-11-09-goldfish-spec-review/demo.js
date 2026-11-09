/* Northwind Billing
   Toy Goldfish review. Deterministic rules over the spec text only.
   reviewSpec(spec) must not read ELEPHANT_NOTES. The page compares
   those notes afterwards, for the human, and says so.
   No network. No model. */

(function (root) {
  "use strict";

  var LEAKS = [
    "as discussed",
    "as we discussed",
    "like before",
    "like last time",
    "like we did",
    "we did before",
    "the usual export",
    "the usual columns",
    "the usual fields",
    "the usual way",
    "the usual",
    "as usual",
    "you know",
    "per the chat",
    "from earlier",
    "see above",
    "as mentioned",
    "we already",
    "the team knows",
    "same as before",
    "same approach as before",
    "where it makes sense",
    "the standard columns",
    "the existing",
    "and so on",
    "etc"
  ];

  var VAGUE = [
    "fast",
    "faster",
    "fastest",
    "quick",
    "quickly",
    "blazingly",
    "simple",
    "simply",
    "easy",
    "easily",
    "appropriate",
    "appropriately",
    "reasonable",
    "reasonably",
    "user-friendly",
    "intuitive",
    "robust",
    "robustly",
    "seamless",
    "seamlessly",
    "efficient",
    "efficiently",
    "flexible",
    "various",
    "several",
    "proper",
    "properly",
    "relevant",
    "adequate",
    "sufficient",
    "sufficiently",
    "normal",
    "normally",
    "typical",
    "typically",
    "optimize",
    "optimized",
    "effortlessly",
    "obviously",
    "soon",
    "later",
    "as needed",
    "if necessary",
    "when possible",
    "where appropriate",
    "if needed",
    "something goes wrong"
  ];

  var ACRONYM_ALLOW = {
    YYYY: true,
    MM: true,
    DD: true,
    HH: true,
    SS: true,
    AM: true,
    PM: true
  };

  var SECTIONS = [
    { id: "problem", label: "Problem", re: /\b(problem|goal|background)\b/i },
    { id: "nongoals", label: "Non-goals", re: /\b(non-?goals|out of scope)\b/i },
    { id: "data", label: "Data model", re: /\b(data model|columns|fields|schema)\b/i },
    { id: "files", label: "Files to change", re: /\b(files to change|file boundary|target scope)\b/i },
    { id: "accept", label: "Acceptance criteria", re: /\b(acceptance criteria|done when|test plan)\b/i },
    { id: "errors", label: "Error handling", re: /\b(error handling|failure modes)\b/i }
  ];

  var WEIGHT = { high: 12, medium: 5, low: 2 };

  var WEAK = [
    "# CSV export",
    "",
    "Add CSV export to the invoices page, as discussed. It should be fast and simple, like the usual export we did before.",
    "",
    "Make it user-friendly and handle errors appropriately. Support all the invoices. Use the standard columns.",
    "",
    "The button goes where it makes sense. We'll wire it up the usual way.",
    "",
    "It should be robust and flexible for various cases. Same approach as before. Etc."
  ].join("\n");

  var PARTIAL = [
    "# Invoice CSV export",
    "",
    "## Problem",
    "Finance staff need a file of invoices from the invoices page. The file is a CSV (comma-separated values) they can open in a spreadsheet.",
    "",
    "## Acceptance criteria",
    "- A finance user can export invoices.",
    "- The file has a header row.",
    "- Errors are handled appropriately.",
    "- The export should be reasonably fast.",
    "",
    "## Columns",
    "invoice id, date, customer, status, and the usual total.",
    "",
    "## Error handling",
    "Show an error if something goes wrong.",
    "",
    "Same approach as before for the query. Include all invoices in the selected range."
  ].join("\n");

  var READY = [
    "# Export invoices as a CSV file",
    "",
    "## Problem",
    "A person with the finance role needs a file of invoices for one tenant and one inclusive date range. The file is a CSV (comma-separated values). Today the finance staff copy rows by hand from the invoices page. This document adds one export on that page.",
    "",
    "## Non-goals",
    "- Do not include invoice line items.",
    "- Do not include tax lines.",
    "- Do not produce a PDF (portable document format).",
    "- Do not send the file by email.",
    "- Do not push the file to QuickBooks. QuickBooks is an external accounting product.",
    "",
    "## Data model",
    "The encoding is UTF-8 (8-bit Unicode Transformation Format). Fields are separated by a comma. Each record ends with CRLF (carriage return, line feed). The first record is a header row. The header names, in order, are:",
    "",
    "- invoice_id: string, the invoice primary key",
    "- issued_on: date, format YYYY-MM-DD, calendar date in America/Chicago",
    "- customer_name: string",
    "- status: string, one of draft, open, paid, void",
    "- total: decimal dollars with two digits after the decimal point",
    "",
    "The file name is invoices-{tenant_id}-{date_from}-{date_to}.csv.",
    "",
    "A cell whose first character is = or + or - or @ is stored with a single quote as a prefix. A spreadsheet then does not treat the cell as a formula.",
    "",
    "## Files to change",
    "- services/billing/export_invoices.py (create)",
    "- web/billing/routes.py (modify)",
    "- web/templates/billing/invoices.html (modify)",
    "- tests/billing/test_export_invoices.py (create)",
    "",
    "## Function signatures",
    "Create this function in services/billing/export_invoices.py:",
    "",
    "export_invoices_csv(tenant_id: str, date_from: date, date_to: date, actor_id: str) -> ExportResult",
    "",
    "ExportResult is a record with three fields: status_code (integer), body (bytes), and filename (string).",
    "",
    "Add this route in web/billing/routes.py:",
    "",
    "POST /billing/invoices/export",
    "",
    "POST (form submit method) carries the form body. The handler name is export_invoices. The handler reads tenant_id from the session, date_from and date_to from the form, and actor_id from the session. The handler calls export_invoices_csv and returns body and filename.",
    "",
    "In web/templates/billing/invoices.html, add a button labeled Export CSV beside the date filter. The button submits the form to POST /billing/invoices/export.",
    "",
    "## Acceptance criteria",
    "- A finance user with a range that contains 1 to 10000 data rows receives status 200 and a file that matches the data model.",
    "- A range with zero invoices receives status 200 and a file that contains only the header row.",
    "- A range with 10001 data rows receives status 413 and the message Narrow the date range. The response has no file. The response does not drop rows.",
    "- A caller who lacks the finance role receives status 403 and no file.",
    "- A request with date_from after date_to, or with either date missing, receives status 400 and the name of the field.",
    "- The handler returns within 30 seconds. If the query exceeds 30 seconds, the handler responds with status 504 and no file.",
    "- tests/billing/test_export_invoices.py asserts the 10000 row cap, the header-only file, status 403, status 400, status 413, and the single-quote prefix.",
    "",
    "## Error handling",
    "- Missing or reversed dates: status 400 and no file.",
    "- Caller lacks the finance role: status 403 and no file.",
    "- More than 10000 data rows: status 413, the message Narrow the date range, and no file.",
    "- Query time exceeds 30 seconds: status 504 and no file.",
    "- A cell that starts with = or + or - or @ is stored with a single quote prefix."
  ].join("\n");

  var SAMPLES = [
    {
      id: "weak",
      label: "Weak handoff",
      hint: "What a busy thread sounds like when it is pasted into the agent.",
      text: WEAK
    },
    {
      id: "partial",
      label: "Partial outline",
      hint: "Headings are present. The decisions from the Elephant session are still missing.",
      text: PARTIAL
    },
    {
      id: "ready",
      label: "Ready for an agent",
      hint: "The same feature, with the decisions written down.",
      text: READY
    }
  ];

  var ELEPHANT_NOTES = [
    {
      id: "role",
      title: "Who may export",
      detail: "Only the finance role. Anyone else receives status 403 and no file.",
      anchors: ["finance", "403"]
    },
    {
      id: "button",
      title: "Where the button goes",
      detail: "A button labeled Export CSV, beside the date filter, in web/templates/billing/invoices.html.",
      anchors: ["Export CSV", "web/templates/billing/invoices.html", "date filter"]
    },
    {
      id: "route",
      title: "Route and handler",
      detail: "POST /billing/invoices/export in web/billing/routes.py. The handler name is export_invoices.",
      anchors: ["POST /billing/invoices/export", "web/billing/routes.py", "The handler name is export_invoices"]
    },
    {
      id: "fn",
      title: "Function",
      detail: "export_invoices_csv(tenant_id, date_from, date_to, actor_id) -> ExportResult in services/billing/export_invoices.py.",
      anchors: [
        "export_invoices_csv(tenant_id: str, date_from: date, date_to: date, actor_id: str) -> ExportResult",
        "services/billing/export_invoices.py"
      ]
    },
    {
      id: "columns",
      title: "Columns, in order",
      detail: "invoice_id, issued_on, customer_name, status, total. issued_on is a calendar date in America/Chicago, written YYYY-MM-DD. total is decimal dollars with two digits after the decimal point.",
      anchors: ["invoice_id", "issued_on", "customer_name", "America/Chicago", "YYYY-MM-DD", "two digits"]
    },
    {
      id: "shape",
      title: "File shape",
      detail: "UTF-8, a comma between fields, a header row, CRLF line endings. File name invoices-{tenant_id}-{date_from}-{date_to}.csv.",
      anchors: ["UTF-8", "comma", "header row", "CRLF", "invoices-{tenant_id}-{date_from}-{date_to}.csv"]
    },
    {
      id: "cap",
      title: "Row cap",
      detail: "At most 10000 data rows. Over the cap, status 413 and the message Narrow the date range. The response has no file.",
      anchors: ["10000", "413", "Narrow the date range"]
    },
    {
      id: "empty",
      title: "Empty range",
      detail: "Zero invoices returns status 200 and a file that contains only the header row.",
      anchors: ["zero invoices", "200", "only the header row"]
    },
    {
      id: "dates",
      title: "Bad dates",
      detail: "If date_from is after date_to, or a date is missing, status 400 and the field name.",
      anchors: ["date_from after date_to", "400"]
    },
    {
      id: "formula",
      title: "Formula injection",
      detail: "A cell that starts with =, +, -, or @ is stored with a single quote prefix.",
      anchors: ["single quote"]
    },
    {
      id: "nongoals",
      title: "Left out on purpose",
      detail: "No line items, no tax lines, no PDF, no email send, no QuickBooks push.",
      anchors: ["line items", "tax lines", "PDF", "QuickBooks"]
    },
    {
      id: "tests",
      title: "Tests",
      detail: "tests/billing/test_export_invoices.py covers the cap, the header-only file, status 403, status 400, status 413, and the single-quote prefix.",
      anchors: ["tests/billing/test_export_invoices.py", "single-quote prefix"]
    }
  ];

  function linesOf(spec) {
    return String(spec || "").replace(/\r\n/g, "\n").split("\n");
  }

  function escapeReg(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function isHeading(line) {
    return /^#{1,6}\s+\S/.test(line);
  }

  function headingText(line) {
    return line.replace(/^#{1,6}\s+/, "").trim();
  }

  function findHeading(lines, re) {
    for (var i = 0; i < lines.length; i++) {
      if (isHeading(lines[i]) && re.test(headingText(lines[i]))) return i;
    }
    return -1;
  }

  function sectionText(lines, re) {
    var start = findHeading(lines, re);
    if (start < 0) return "";
    var out = [];
    for (var i = start + 1; i < lines.length; i++) {
      if (isHeading(lines[i])) break;
      out.push(lines[i]);
    }
    return out.join("\n").trim();
  }

  function clip(text, max) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (clean.length <= max) return clean;
    return clean.slice(0, max - 1).trim() + "…";
  }

  function filePaths(spec) {
    var re = /(?:^|[\s`'"(\[])((?:[\w.-]+\/)+[\w.-]+\.(?:py|ts|tsx|js|jsx|go|rb|sql|html|css|vue|json|md))\b/g;
    var found = [];
    var match;
    while ((match = re.exec(spec))) {
      if (found.indexOf(match[1]) === -1) found.push(match[1]);
    }
    return found;
  }

  function signatures(spec) {
    var re = /^[ \t]*([A-Za-z_][A-Za-z0-9_]*\s*\([^)\n]*\)\s*(?:->|→)\s*\S+)/gm;
    var found = [];
    var match;
    while ((match = re.exec(spec))) {
      var line = match[1].trim();
      if (found.indexOf(line) === -1) found.push(line);
    }
    return found;
  }

  function hasAnchor(spec, anchor) {
    if (/^\d+$/.test(anchor)) {
      return new RegExp("(?<![0-9])" + anchor + "(?![0-9])").test(spec);
    }
    return spec.toLowerCase().indexOf(String(anchor).toLowerCase()) !== -1;
  }

  function compareNotes(spec) {
    var text = String(spec || "");
    return ELEPHANT_NOTES.map(function (note) {
      var seen = note.anchors.every(function (anchor) {
        return hasAnchor(text, anchor);
      });
      return {
        id: note.id,
        title: note.title,
        detail: note.detail,
        seen: seen
      };
    });
  }

  function finding(persona, severity, line, quote, message) {
    return {
      persona: persona,
      severity: severity,
      line: line,
      quote: quote ? String(quote).trim() : "",
      message: message
    };
  }

  function phraseFindings(lines, phrases, persona, severity, messageFor) {
    var ordered = phrases.slice().sort(function (a, b) {
      return b.length - a.length;
    });
    var found = [];
    lines.forEach(function (line, index) {
      var taken = [];
      ordered.forEach(function (phrase) {
        var re = new RegExp("\\b" + escapeReg(phrase) + "\\b", "gi");
        var match;
        while ((match = re.exec(line))) {
          var start = match.index;
          var end = start + match[0].length;
          var overlaps = taken.some(function (span) {
            return start < span.end && end > span.start;
          });
          if (!overlaps) {
            taken.push({ start: start, end: end });
            found.push(finding(
              persona,
              severity,
              index + 1,
              line,
              messageFor(match[0])
            ));
          }
          if (match.index === re.lastIndex) re.lastIndex += 1;
        }
      });
    });
    return found;
  }

  function acronymsIn(spec) {
    var re = /\b[A-Z]{2,}(?:-\d+)?\b/g;
    var found = [];
    var match;
    while ((match = re.exec(spec))) {
      if (!ACRONYM_ALLOW[match[0]] && found.indexOf(match[0]) === -1) found.push(match[0]);
    }
    return found;
  }

  function acronymDefined(spec, acronym) {
    var escaped = escapeReg(acronym);
    var after = new RegExp("\\([^)]*\\b" + escaped + "\\b[^)]*\\)");
    var before = new RegExp("\\b" + escaped + "\\b\\s*\\([^)]*[a-z][^)]*\\)");
    return after.test(spec) || before.test(spec);
  }

  function pascalTypes(spec) {
    var re = /\b[A-Z][a-z]+(?:[A-Z][a-z0-9]+)+\b/g;
    var found = [];
    var match;
    while ((match = re.exec(spec))) {
      if (found.indexOf(match[0]) === -1) found.push(match[0]);
    }
    return found;
  }

  function lineOf(lines, re) {
    for (var i = 0; i < lines.length; i++) {
      if (re.test(lines[i])) return i + 1;
    }
    return 0;
  }

  function firstTextLine(lines) {
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].trim()) return i + 1;
    }
    return 1;
  }

  function quoteAt(lines, line) {
    if (!line || line < 1 || line > lines.length) return "";
    return lines[line - 1];
  }

  function aboutExport(spec) {
    return /\b(invoice|invoices|csv|export)\b/i.test(spec);
  }

  function comprehensionFindings(spec, lines) {
    var found = [];
    found = found.concat(phraseFindings(lines, LEAKS, "comprehension", "high", function (term) {
      return "“" + term + "” points at a conversation this reviewer does not have. Write the decision in the spec.";
    }));
    found = found.concat(phraseFindings(lines, VAGUE, "comprehension", "medium", function (term) {
      return "“" + term + "” is not a test a stranger can run. Name the limit, the status, or the behavior. The word list is in the spirit of ASD-STE100, which leaves words like fast, simple, and appropriate unapproved.";
    }));
    found = found.concat(phraseFindings(lines, ["should"], "comprehension", "low", function () {
      return "“should” can be skipped. Write the behavior as a fact: who receives which status, and what the file contains.";
    }));

    acronymsIn(spec).forEach(function (acronym) {
      if (acronymDefined(spec, acronym)) return;
      var line = lineOf(lines, new RegExp("\\b" + escapeReg(acronym) + "\\b"));
      found.push(finding(
        "comprehension",
        "medium",
        line,
        quoteAt(lines, line),
        acronym + " is not expanded in the spec. Expand it once, in the form " + acronym + " (the words it stands for)."
      ));
    });

    pascalTypes(spec).forEach(function (name) {
      var defined = new RegExp("\\b" + escapeReg(name) + "\\b\\s+is\\b", "i").test(spec);
      if (defined) return;
      var line = lineOf(lines, new RegExp("\\b" + escapeReg(name) + "\\b"));
      found.push(finding(
        "comprehension",
        "medium",
        line,
        quoteAt(lines, line),
        name + " is used and never defined. Say what fields it has, and the type of each field."
      ));
    });

    if (!String(spec || "").trim()) {
      found.push(finding(
        "comprehension",
        "high",
        0,
        "",
        "The spec is empty. There is nothing to summarize."
      ));
    }
    return found;
  }

  function antagonistFindings(spec, lines) {
    if (!aboutExport(spec)) {
      if (String(spec || "").trim()) {
        return [finding(
          "antagonist",
          "low",
          0,
          "",
          "This checklist is the one a stranger asks about an invoice CSV export. The spec does not mention invoices, CSV, or export, so those questions stay quiet."
        )];
      }
      return [];
    }

    var checks = [
      {
        ok: /\bfinance\b/i.test(spec) && /\b403\b/.test(spec),
        severity: "high",
        re: /\b(finance|role|permission|button|export)\b/i,
        message: "Who is allowed to export, and what does a caller without that role receive? Name the role and the status code. A guess here leaks another tenant’s invoices."
      },
      {
        ok: /\btenant\b/i.test(spec),
        severity: "high",
        re: /\b(invoice|export|file|tenant)\b/i,
        message: "The spec never says the file is limited to one tenant. I would have to guess whose invoices go in the file."
      },
      {
        ok: /\bUTF-8\b/.test(spec),
        severity: "medium",
        re: /\b(encoding|file|csv|UTF-8)\b/i,
        message: "Encoding is unstated. I would pick one, and a spreadsheet on another machine would split the customer names."
      },
      {
        ok: /\bcomma\b/i.test(spec) && /\bheader row\b/i.test(spec),
        severity: "medium",
        re: /\b(column|field|header|csv|file)\b/i,
        message: "The field separator and the header row are unstated. I would not know whether the first record is names or data."
      },
      {
        ok: /\bzero invoices\b/i.test(spec) || /\bonly the header row\b/i.test(spec),
        severity: "medium",
        re: /\b(empty|zero|header|error|invoice)\b/i,
        message: "A range with no invoices has no specified result. I might return an error, or a file, or nothing."
      },
      {
        ok: /\b400\b/.test(spec) && /date_from after date_to/i.test(spec),
        severity: "medium",
        re: /\b(date|range|error|invalid)\b/i,
        message: "Reversed or missing dates have no specified status. I would have to invent the error."
      },
      {
        ok: /\b(?:10000|10,000)\b/.test(spec) && /\b413\b/.test(spec),
        severity: "high",
        re: /\b(all|every|row|limit|export|invoice)\b/i,
        message: "There is no row cap and no status for a range over that cap. I might truncate the file and call it done."
      },
      {
        ok: /\b30 seconds\b/i.test(spec),
        severity: "medium",
        re: /\b(time|timeout|query|second|fast|export)\b/i,
        message: "There is no time limit. “Fast” does not tell me when to stop the query."
      },
      {
        ok: /America\/Chicago/.test(spec),
        severity: "medium",
        re: /\b(date|issued|time|day)\b/i,
        message: "The calendar for dates is unstated. I would use the server clock, and a date near midnight would land on the wrong day."
      },
      {
        ok: /\bsingle quote\b/i.test(spec),
        severity: "high",
        re: /\b(column|cell|field|customer|formula|csv)\b/i,
        message: "A cell that starts with =, +, -, or @ can become a formula when the file is opened. The spec does not say how to prefix it."
      },
      {
        ok: /\bline items\b/i.test(spec),
        severity: "medium",
        re: /\b(column|invoice|total|file)\b/i,
        message: "The spec never says whether invoice line items are in the file. Including them and leaving them out are different features."
      }
    ];

    return checks.filter(function (check) {
      return !check.ok;
    }).map(function (check) {
      var line = lineOf(lines, check.re) || firstTextLine(lines);
      return finding("antagonist", check.severity, line, quoteAt(lines, line), check.message);
    });
  }

  function readinessFindings(spec, lines) {
    var found = [];
    SECTIONS.forEach(function (section) {
      if (findHeading(lines, section.re) >= 0) return;
      found.push(finding(
        "readiness",
        "high",
        0,
        "",
        "Missing section: " + section.label + ". Add a heading with that name and the decisions under it."
      ));
    });

    var paths = filePaths(spec);
    if (!paths.length) {
      found.push(finding(
        "readiness",
        "high",
        lineOf(lines, /\b(file|page|button|route|handler)\b/i),
        "",
        "No repository path. Name each file to create or modify, relative to the repo root, such as services/billing/export_invoices.py."
      ));
    } else if (!paths.some(function (path) { return /test/i.test(path); })) {
      found.push(finding(
        "readiness",
        "medium",
        0,
        "",
        "No test path. Name the test file and the cases it has to assert."
      ));
    }

    var sigs = signatures(spec);
    if (!sigs.length) {
      found.push(finding(
        "readiness",
        "high",
        lineOf(lines, /\b(function|handler|export)\b/i),
        "",
        "No function signature. Write the name, the arguments, the types, and the return type, in the form name(arg: type) -> Result."
      ));
    }

    var dataBody = sectionText(lines, SECTIONS[2].re);
    if (dataBody) {
      var typed = dataBody.match(/:\s*(string|date|decimal|integer|bytes|bool)\b/gi) || [];
      if (typed.length < 3) {
        found.push(finding(
          "readiness",
          "medium",
          findHeading(lines, SECTIONS[2].re) + 1,
          quoteAt(lines, findHeading(lines, SECTIONS[2].re) + 1),
          "Columns are named and their types are not. Give each field a type. Say the order, the date format, and the unit of the amount."
        ));
      }
    }

    lines.forEach(function (line, index) {
      if (/\b(all|every)\b[^.\n]{0,40}\b(invoices|rows|records)\b/i.test(line) && !/\d/.test(line)) {
        found.push(finding(
          "readiness",
          "high",
          index + 1,
          line,
          "This line covers every row and gives no cap. State the maximum number of data rows and the status when the range is larger."
        ));
      }
    });

    if (String(spec || "").trim() && !/\d{2,}/.test(spec)) {
      found.push(finding(
        "readiness",
        "high",
        0,
        "",
        "No number of two or more digits. A row cap, a timeout, or a status code is missing, so I would pick them."
      ));
    }

    if (/\bbutton\b/i.test(spec) && !/templates\/[\w./-]+\.html\b/.test(spec)) {
      found.push(finding(
        "readiness",
        "medium",
        lineOf(lines, /\bbutton\b/i),
        quoteAt(lines, lineOf(lines, /\bbutton\b/i)),
        "The spec mentions a button and does not name the template file."
      ));
    }

    return found;
  }

  function checkScore(spec, lines) {
    if (!String(spec || "").trim()) return 0;
    var items = [];
    function add(ok) { items.push(!!ok); }

    SECTIONS.forEach(function (section) {
      add(findHeading(lines, section.re) >= 0);
    });
    var paths = filePaths(spec);
    add(paths.length > 0);
    add(paths.some(function (path) { return /test/i.test(path); }));
    add(signatures(spec).length > 0);
    if (findHeading(lines, SECTIONS[2].re) >= 0) {
      var typed = (sectionText(lines, SECTIONS[2].re).match(/:\s*(string|date|decimal|integer|bytes|bool)\b/gi) || []);
      add(typed.length >= 3);
    }
    var unbounded = lines.some(function (line) {
      return /\b(all|every)\b[^.\n]{0,40}\b(invoices|rows|records)\b/i.test(line) && !/\d/.test(line);
    });
    add(!unbounded);
    add(/\d{2,}/.test(spec));
    add(phraseFindings(lines, LEAKS, "comprehension", "high", function () { return ""; }).length === 0);
    add(phraseFindings(lines, VAGUE, "comprehension", "medium", function () { return ""; }).length === 0);
    var acronyms = acronymsIn(spec);
    if (acronyms.length) {
      add(acronyms.every(function (acronym) { return acronymDefined(spec, acronym); }));
    }
    var typeNames = pascalTypes(spec);
    if (typeNames.length) {
      add(typeNames.every(function (name) {
        return new RegExp("\\b" + escapeReg(name) + "\\b\\s+is\\b", "i").test(spec);
      }));
    }
    if (/\bbutton\b/i.test(spec)) {
      add(/templates\/[\w./-]+\.html\b/.test(spec));
    }
    if (aboutExport(spec)) {
      add(/\bfinance\b/i.test(spec) && /\b403\b/.test(spec));
      add(/\btenant\b/i.test(spec));
      add(/\bUTF-8\b/.test(spec));
      add(/\bcomma\b/i.test(spec) && /\bheader row\b/i.test(spec));
      add(/\bzero invoices\b/i.test(spec) || /\bonly the header row\b/i.test(spec));
      add(/\b400\b/.test(spec) && /date_from after date_to/i.test(spec));
      add(/\b(?:10000|10,000)\b/.test(spec) && /\b413\b/.test(spec));
      add(/\b30 seconds\b/i.test(spec));
      add(/America\/Chicago/.test(spec));
      add(/\bsingle quote\b/i.test(spec));
      add(/\bline items\b/i.test(spec));
    }

    var passed = items.filter(Boolean).length;
    return Math.round(100 * passed / items.length);
  }

  function summarize(spec) {
    var lines = linesOf(spec);
    var title = "";
    for (var i = 0; i < lines.length; i++) {
      if (isHeading(lines[i])) {
        title = headingText(lines[i]);
        break;
      }
    }
    if (!title) {
      var first = lines.filter(function (line) { return line.trim(); })[0] || "";
      title = clip(first, 80) || "(no title)";
    }
    var problem = sectionText(lines, SECTIONS[0].re);
    var opening = "";
    if (!problem) {
      for (var j = 0; j < lines.length; j++) {
        if (!lines[j].trim() || isHeading(lines[j])) continue;
        opening = lines[j].trim();
        break;
      }
    }
    var bullets = lines.filter(function (line) {
      return /^[ \t]*[-*]\s+\S/.test(line);
    }).map(function (line) {
      return line.replace(/^[ \t]*[-*]\s+/, "").trim();
    }).slice(0, 6);
    var numbers = [];
    lines.forEach(function (line) {
      if (/\d/.test(line) && numbers.length < 5) numbers.push(line.trim());
    });
    return {
      title: title,
      problem: problem ? clip(problem, 420) : "",
      opening: clip(opening, 280),
      bullets: bullets,
      files: filePaths(spec),
      signatures: signatures(spec),
      numbers: numbers
    };
  }

  function reviewSpec(spec) {
    var text = String(spec || "");
    var lines = linesOf(text);
    var findings = []
      .concat(comprehensionFindings(text, lines))
      .concat(antagonistFindings(text, lines))
      .concat(readinessFindings(text, lines));

    var seen = {};
    findings = findings.filter(function (item) {
      var key = item.persona + "|" + item.severity + "|" + item.line + "|" + item.message;
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    });

    var rank = { high: 0, medium: 1, low: 2 };
    var personaRank = { comprehension: 0, antagonist: 1, readiness: 2 };
    findings.sort(function (a, b) {
      if (personaRank[a.persona] !== personaRank[b.persona]) {
        return personaRank[a.persona] - personaRank[b.persona];
      }
      if ((a.line || 0) !== (b.line || 0)) return (a.line || 0) - (b.line || 0);
      return rank[a.severity] - rank[b.severity];
    });

    var counts = { high: 0, medium: 0, low: 0 };
    findings.forEach(function (item) {
      counts[item.severity] += 1;
    });
    var score = Math.max(0, checkScore(text, lines) - WEIGHT.low * counts.low);

    function gate(persona) {
      var blocking = findings.some(function (item) {
        return item.persona === persona && item.severity !== "low";
      });
      return blocking ? "no-go" : "go";
    }

    var gates = {
      comprehension: gate("comprehension"),
      antagonist: gate("antagonist"),
      readiness: gate("readiness")
    };
    var verdict = (gates.comprehension === "go" && gates.antagonist === "go" && gates.readiness === "go")
      ? "go"
      : "no-go";

    return {
      findings: findings,
      summary: summarize(text),
      gates: gates,
      verdict: verdict,
      score: score,
      counts: counts,
      lineCount: lines.length
    };
  }

  var api = {
    SAMPLES: SAMPLES,
    ELEPHANT_NOTES: ELEPHANT_NOTES,
    reviewSpec: reviewSpec,
    compareNotes: compareNotes,
    WEIGHT: WEIGHT
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.GoldfishReview = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
