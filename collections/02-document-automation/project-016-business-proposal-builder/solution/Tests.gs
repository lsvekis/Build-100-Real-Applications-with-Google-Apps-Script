/**
 * Tests for serviceCodes(), priceProposal(), formatMoney() and pricingRows()
 * in Code.gs. They use plain values and never create documents.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const web = { name: "Website redesign", price: 4800 };
  const seo = { name: "Search optimization", price: 1250 };
  const results = [
    test_("service codes are split, trimmed and upper-cased", () => {
      assertEqual_(serviceCodes(" web; seo,ads "), ["WEB", "SEO", "ADS"]);
    }),
    test_("duplicate service codes are removed", () => {
      assertEqual_(serviceCodes("WEB; web; SEO"), ["WEB", "SEO"]);
    }),
    test_("a 10% discount is taken from the subtotal", () => {
      const p = priceProposal([web, seo], 0.1);
      assertEqual_([p.subtotal, p.discount, p.total], [6050, 605, 5445]);
    }),
    test_("money has a currency sign, thousands separators and cents", () => {
      assertEqual_(formatMoney(1234567.5), "$1,234,567.50");
    }),
    test_("negative amounts put the minus sign first", () => {
      assertEqual_(formatMoney(-605), "-$605.00");
    }),
    test_("the pricing table has no discount row when there is no discount", () => {
      assertEqual_(pricingRows(priceProposal([seo], 0)), [["Service", "Price"], ["Search optimization", "$1,250.00"], ["Subtotal", "$1,250.00"], ["Total", "$1,250.00"]]);
    }),
    test_("discounts are rounded to cents", () => {
      assertEqual_(priceProposal([{ name: "Audit", price: 333.35 }], 0.15).discount, 50);
    })
  ];
  const passed = results.filter(Boolean).length;
  console.log(passed + " passed, " + (results.length - passed) + " failed");
  return { passed, failed: results.length - passed };
}

function test_(name, fn) {
  try {
    fn();
    console.log("PASS " + name);
    return true;
  } catch (e) {
    console.log("FAIL " + name + ": " + e.message);
    return false;
  }
}

function assertEqual_(actual, expected) {
  const a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) {
    throw new Error("expected " + b + " but got " + a);
  }
}
