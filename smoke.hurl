GET https://waqt-api.haccoo.dev/
HTTP 200
[Asserts]
jsonpath "$.status" == "ok"

GET https://waqt-api.haccoo.dev/faqs
Accept-Language: en
HTTP 200
[Asserts]
jsonpath "$.data.returnedLanguage" == "en"
jsonpath "$.data.items" count > 0
