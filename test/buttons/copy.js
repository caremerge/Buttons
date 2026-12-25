describe('buttons - copy', function() {
	dt.libs({
		js: ['jquery', 'datatables', 'buttons', 'buttons-html5'],
		css: ['datatables', 'buttons']
	});

	let table;
	let output;

	function capture(text) {
		output = text;
		return text;
	}

	function copy(idx) {
		table.button(idx).trigger();
		$('div.dt-button-info').click();
		return output.split('\n');
	}

	describe('Formula escaping', function() {
		dt.html('basic');
		it('Escapes cells that start with a formula character', function() {
			$.fx.off = true; // disables lightbox animation
			$('#example thead th:eq(0)').text('=1001+1001');

			table = $('#example').DataTable({
				dom: 'Bfrtip',
				ordering: false,
				buttons: [
					{ extend: 'copy', title: '', newline: '\n', customize: capture },
					{ extend: 'copy', title: '', newline: '\n', customize: capture, exportOptions: { stripNewlines: false } }
				]
			});

			table.clear().rows.add([
				['=B2', '+1+1', '-1+1', '@SUM(1,1)', '<b>=HYPERLINK("http://example.com","link")</b>', '-5'],
				['"=1+1"', 'a=b', 'safe', '1', '2', '3']
			]).draw();

			let rows = copy(0);

			expect(rows[0]).toBe("'=1001+1001\tPosition\tOffice\tAge\tStart date\tSalary");
			expect(rows[1]).toBe("'=B2\t'+1+1\t'-1+1\t'@SUM(1,1)\t'=HYPERLINK(\"http://example.com\",\"link\")\t-5");
			expect(rows[2]).toBe('\'"=1+1"\ta=b\tsafe\t1\t2\t3');
		});
		it('Escapes formulas that follow a tab inside a cell', function() {
			table.cell(1, 1).data('a\t=1+1');

			expect(copy(0)[2]).toBe('\'"=1+1"\ta\t\'=1+1\tsafe\t1\t2\t3');
		});
		it('Escapes formulas that follow a newline inside a cell', function() {
			table.cell(1, 1).data('a\n+1+1');

			let rows = copy(1);

			expect(rows[2]).toBe('\'"=1+1"\ta');
			expect(rows[3]).toBe("'+1+1\tsafe\t1\t2\t3");
		});
	});
});
