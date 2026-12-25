describe('buttons - print', function () {
	dt.libs({
		js: ['jquery', 'datatables', 'buttons', 'buttons-print'],
		css: ['datatables', 'buttons']
	});

	var markup = '</title></h1></div><img class="print-markup" src="x" onerror="opener.printMarkupRan = true">';

	// Open the print view with the print dialogue and automatic close suppressed
	async function printView() {
		var realOpen = window.open;
		var win;
		var closeWin;

		window.open = function () {
			win = realOpen.apply(window, arguments);
			closeWin = win.close.bind(win);
			win.print = function () {};
			win.close = function () {};
			return win;
		};

		$('button.buttons-print').trigger('click');
		window.open = realOpen;

		await dt.sleep(200);

		var doc = win.document;
		var divs = doc.body.querySelectorAll(':scope > div');
		var view = {
			title: doc.title,
			heading: doc.querySelector('h1').textContent,
			messageTop: divs[0].textContent,
			messageBottom: divs[divs.length - 1].textContent,
			messageTopHtml: divs[0].innerHTML,
			markupElements: doc.querySelectorAll('.print-markup').length
		};

		closeWin();

		return view;
	}

	function addCaption(text, side) {
		var caption = document.createElement('caption');

		caption.textContent = text;
		caption.style.captionSide = side;
		$('#example').prepend(caption);
	}

	beforeEach(function () {
		window.printMarkupRan = false;
	});

	describe('Title', function () {
		dt.html('basic');
		it('Shows document title markup as text', async function () {
			document.title = markup;
			$('#example').DataTable({
				dom: 'Bfrtip',
				buttons: ['print']
			});

			var view = await printView();

			expect(view.title).toBe(markup);
			expect(view.heading).toBe(markup);
			expect(view.markupElements).toBe(0);
			expect(window.printMarkupRan).toBe(false);
		});

		dt.html('basic');
		it('Shows document title with entities unchanged', async function () {
			document.title = 'Sales & Marketing <2021>';
			$('#example').DataTable({
				dom: 'Bfrtip',
				buttons: ['print']
			});

			var view = await printView();

			expect(view.title).toBe('Sales & Marketing <2021>');
			expect(view.heading).toBe('Sales & Marketing <2021>');
		});

		dt.html('basic');
		it('Shows title from a function as text', async function () {
			document.title = markup;
			$('#example').DataTable({
				dom: 'Bfrtip',
				buttons: [
					{
						extend: 'print',
						title: function () {
							return 'Report: *';
						}
					}
				]
			});

			var view = await printView();

			expect(view.heading).toBe('Report: ' + markup);
			expect(view.markupElements).toBe(0);
			expect(window.printMarkupRan).toBe(false);
		});
	});

	describe('Messages', function () {
		dt.html('basic');
		it('Shows top caption markup as text', async function () {
			document.title = 'Staff list';
			addCaption(markup, 'top');
			$('#example').DataTable({
				dom: 'Bfrtip',
				buttons: ['print']
			});

			var view = await printView();

			expect(view.messageTop).toBe(markup);
			expect(view.markupElements).toBe(0);
			expect(window.printMarkupRan).toBe(false);
		});

		dt.html('basic');
		it('Shows bottom caption markup as text', async function () {
			document.title = 'Staff list';
			addCaption(markup, 'bottom');
			$('#example').DataTable({
				dom: 'Bfrtip',
				buttons: ['print']
			});

			var view = await printView();

			expect(view.messageBottom).toBe(markup);
			expect(view.messageTop).toBe('');
			expect(view.markupElements).toBe(0);
			expect(window.printMarkupRan).toBe(false);
		});

		dt.html('basic');
		it('Shows caption markup as text when messageTop is a function', async function () {
			document.title = 'Staff list';
			addCaption(markup, 'top');
			$('#example').DataTable({
				dom: 'Bfrtip',
				buttons: [
					{
						extend: 'print',
						messageTop: function () {
							return '*';
						}
					}
				]
			});

			var view = await printView();

			expect(view.messageTop).toBe(markup);
			expect(view.markupElements).toBe(0);
			expect(window.printMarkupRan).toBe(false);
		});

		dt.html('basic');
		it('Still renders HTML in a configured message', async function () {
			document.title = 'Staff list';
			$('#example').DataTable({
				dom: 'Bfrtip',
				buttons: [
					{
						extend: 'print',
						messageTop: '<strong>Confidential</strong>'
					}
				]
			});

			var view = await printView();

			expect(view.messageTopHtml).toBe('<strong>Confidential</strong>');
		});
	});
});
