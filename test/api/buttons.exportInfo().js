describe('buttons - buttons.exportInfo()', function () {
	dt.libs({
		js: ['jquery', 'datatables', 'buttons'],
		css: ['datatables', 'buttons']
	});

	let table;

	describe('Functional tests', function () {
		dt.html('basic');
		it('Returns the document title and caption as plain text by default', function () {
			document.title = 'Sales & <Marketing>';
			$('<caption style="caption-side: top"/>')
				.text('Q1 & <Q2>')
				.prependTo('#example');

			table = $('#example').DataTable();
			var info = table.buttons.exportInfo({ title: '*', messageTop: '*' });

			expect(info.title).toBe('Sales & <Marketing>');
			expect(info.messageTop).toBe('Q1 & <Q2>');
		});
		it('HTML-encodes the title and caption when requested', function () {
			var info = table.buttons.exportInfo({ title: 'Report: *', messageTop: '*' }, true);

			expect(info.title).toBe('Report: Sales &amp; &lt;Marketing&gt;');
			expect(info.messageTop).toBe('Q1 &amp; &lt;Q2&gt;');
		});
		it('Does not encode a configured message', function () {
			var info = table.buttons.exportInfo({ messageTop: '<b>Note</b>' }, true);

			expect(info.messageTop).toBe('<b>Note</b>');
		});
	});
});
