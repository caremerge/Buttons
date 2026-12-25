describe('buttons - csv', function() {
	dt.libs({
		js: ['jquery', 'datatables', 'buttons', 'buttons-html5', 'buttons-flash'],
		css: ['datatables', 'buttons']
	});

	let table;
	let output;

	function capture(csv) {
		output = csv;
		return csv;
	}

	function lines() {
		return output.split('\n');
	}

	function init() {
		$.fx.off = true; // disables lightbox animation
		$('#example thead th:eq(0)').text('=1001+1001');
		$('#example tfoot th:eq(5)').text('=5+5');

		table = $('#example').DataTable({
			dom: 'Bfrtip',
			ordering: false,
			buttons: [{ extend: 'csv', footer: true, newline: '\n', customize: capture }]
		});

		table.clear().rows.add([
			['=B2', '+1+1', '-1+1', '@SUM(1,1)', '<b>=HYPERLINK("http://example.com","link")</b>', 'safe'],
			[' =1+1', '"=1+1"', '&#61;1+1', 'a=b', '-5', '1,000.5']
		]).draw();
	}

	describe('Formula escaping - HTML5', function() {
		dt.html('basic');
		it('Escapes body cells that start with a formula character', function() {
			init();
			table.button(0).trigger();

			expect(lines()[1]).toBe('"\'=B2","\'+1+1","\'-1+1","\'@SUM(1,1)","\'=HYPERLINK(""http://example.com"",""link"")","safe"');
		});
		it('Escapes formulas after trimming, entity decoding and inside quotes', function() {
			expect(lines()[2]).toBe('"\'=1+1","\'""=1+1""","\'=1+1","a=b","-5","1,000.5"');
		});
		it('Escapes header and footer cells', function() {
			expect(lines()[0]).toBe('"\'=1001+1001","Position","Office","Age","Start date","Salary"');
			expect(lines()[3]).toBe('"Name","Position","Office","Age","Start date","\'=5+5"');
		});
	});

	describe('Formula escaping - Flash', function() {
		dt.html('basic');
		it('Escapes the same cells as the HTML5 button', function() {
			init();
			table.button(0).trigger();
			let html5 = output;

			let flash = {
				text: '',
				setAction: function() {},
				setFileName: function() {},
				clearText: function() {
					this.text = '';
				},
				appendText: function(str) {
					this.text += str;
				}
			};
			let config = $.extend({}, $.fn.dataTable.ext.buttons.csvFlash, {
				_flash: flash,
				footer: true,
				newline: '\n',
				exportOptions: {}
			});

			$.fn.dataTable.ext.buttons.csvFlash.action(null, table, null, config);

			expect(flash.text).toBe(html5);
			expect(flash.text.split('\n')[0]).toBe('"\'=1001+1001","Position","Office","Age","Start date","Salary"');
		});
		it('Escapes each cell when there is no field boundary', function() {
			let config = $.extend({}, $.fn.dataTable.ext.buttons.csvFlash, {
				_flash: { setAction: function() {}, setFileName: function() {}, clearText: function() {}, appendText: function() {} },
				fieldBoundary: '',
				fieldSeparator: '\t',
				newline: '\n',
				exportOptions: { stripNewlines: false },
				customize: capture
			});

			table.cell(0, 5).data('a\t=1+1\n+1+1');
			$.fn.dataTable.ext.buttons.csvFlash.action(null, table, null, config);

			expect(lines()[1]).toBe("'=B2\t'+1+1\t'-1+1\t'@SUM(1,1)\t'=HYPERLINK(\"http://example.com\",\"link\")\ta\t'=1+1");
			expect(lines()[2]).toBe("'+1+1");
		});
	});
});
