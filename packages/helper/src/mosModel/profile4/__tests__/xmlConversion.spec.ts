import { describe, expect, test } from 'vitest'
import { ROStory } from '../roStory.js'
import { XMLROFullStory } from '../xmlConversion.js'
import { xml2js } from '../../../utils/Utils.js'
import { ensureXMLObject } from '../../../utils/ensureMethods.js'

function parseStory(body: string, strict: boolean) {
	const xml = xml2js(
		`<mos><roStorySend><roID>qa-rundown</roID><storyID>desk</storyID><storyBody>${body}</storyBody></roStorySend></mos>`
	)
	const envelope = ensureXMLObject(xml.mos, strict)
	return XMLROFullStory.fromXML('roStorySend', envelope.roStorySend, strict)
}

function parseBody(body: string, strict: boolean) {
	return parseStory(body, strict).Body
}

const paragraph = (text: string) => ({
	itemType: 'other',
	Type: 'p',
	Content: { $name: 'p', $type: 'text', text },
})

describe.each([false, true])('XMLROFullStory (strict: %s)', (strict) => {
	test('sends a parsed paragraph with its text escaped exactly once', () => {
		const body = '<p>İstanbul &amp; Ankara &lt; 5 mm.</p>'
		const story = parseStory(body, strict)
		expect(new ROStory(story, strict).messageXMLBlocks.end()).toContain(`<storyBody>${body}</storyBody>`)
	})

	test('sends parsed paragraphs in order alongside plain string content', () => {
		const story = parseStory('<p>First</p><p>Second</p>', strict)
		story.Body.push({ itemType: 'other', Type: 'p', Content: 'Third' })
		expect(new ROStory(story, strict).messageXMLBlocks.end()).toContain(
			'<storyBody><p>First</p><p>Second</p><p>Third</p></storyBody>'
		)
	})

	test('preserves a single plain-text paragraph without a story item', () => {
		expect(parseBody('<p>İstanbul &amp; Ankara &lt; 5 mm.</p>', strict)).toEqual([
			paragraph('İstanbul & Ankara < 5 mm.'),
		])
	})

	test('preserves the order of repeated paragraphs', () => {
		expect(parseBody('<p>First</p><p>Second</p>', strict)).toEqual([paragraph('First'), paragraph('Second')])
	})

	test('preserves paragraph and story item order', () => {
		const body = parseBody(
			'<p>First</p><storyItem><itemID>item</itemID><objID>clip</objID><mosID>MOS.QA</mosID></storyItem><p>Second</p>',
			strict
		)
		expect(body.map((item) => item.Type)).toEqual(['p', 'storyItem', 'p'])
		expect(body[0]).toEqual(paragraph('First'))
		expect(body[2]).toEqual(paragraph('Second'))
	})
})
