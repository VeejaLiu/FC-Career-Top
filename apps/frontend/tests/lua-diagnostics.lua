-- Execute the real personalized script in a simulated Live Editor (Lua 5.3+).
local file = assert(io.open(arg[1], 'rb'))
local template = file:read('*a'); file:close()
local secret = 'fct-' .. string.rep('a', 64)
local emitted = {}
local function copy(value)
    if type(value) ~= 'table' then return value end
    local result = {}; for key, item in pairs(value) do result[key] = copy(item) end; return result
end
local function encodeJSON(value)
    if type(value) == 'string' then return '"' .. value:gsub('[%z\1-\31\\"]', function(c)
        if c == '\\' or c == '"' then return '\\' .. c end
        return string.format('\\u%04x', c:byte())
    end) .. '"' end
    if type(value) == 'boolean' or type(value) == 'number' then return tostring(value) end
    local items = {}
    if value[1] ~= nil then
        for _, item in ipairs(value) do items[#items+1] = encodeJSON(item) end
        return '[' .. table.concat(items, ',') .. ']'
    end
    local keys = {}; for key in pairs(value) do keys[#keys+1] = key end; table.sort(keys)
    for _, key in ipairs(keys) do items[#items+1] = encodeJSON(key) .. ':' .. encodeJSON(value[key]) end
    return '{' .. table.concat(items, ',') .. '}'
end
local function fixture(version, options)
    options = options or {}
    local secret = options.secret or secret
    local sent, logs, handlers = {}, {}, {}
    local now = 2000000000
    local storage = options.storage or { files = {}, decoded = {} }
    local files = storage.files
    local function encode(value)
        local result = encodeJSON(value); storage.decoded[result] = copy(value); return result
    end
    local env = setmetatable({}, { __index = _G })
    env._G = env
    env.os = setmetatable({ time = function() return now end }, { __index = os })
    env.os.getenv = function() return 'C:\\Temp' end
    env.os.remove = function(path) files[path] = nil end
    env.io = { open = function(path, mode)
        if mode == 'wb' and ((options.cacheWriteFailure and path:find('outbox',1,true)) or options.curlWriteFailure) then return nil, 'Test write failure' end
        if mode == 'rb' and not files[path] then return nil end
        if mode == 'wb' then files[path] = '' end
        return {
            write = function(self, value) files[path] = files[path] .. value; return self end,
            read = function() return files[path] end,
            close = function() if options.cacheCloseFailure and path:find('outbox',1,true) then return nil, 'Close failure' end; return true end,
        }
    end }
    env.print = function(v) logs[#logs + 1] = v end
    env.LE_VERSION = 'v' .. version .. '.1.0'
    env.ENUM_CM_EVENT_MSG_POST_LOAD_PREPARE = 1
    env.ENUM_CM_EVENT_MSG_ENTERED_HUB_FIRST_TIME = 2
    env.ENUM_CM_EVENT_MSG_SCREEN_HAS_DONE_LOADING = 3
    env.ENUM_CM_EVENT_MSG_DAY_PASSED = 4
    env.ENUM_CM_EVENT_MSG_WEEK_PASSED = 5
    env.IsInCM = function() return not options.outsideCareer end
    env.GetSaveUID = function()
        assert(not options.outsideCareer, 'The save UID is only available in career mode')
        return options.saveUID or string.rep('a', 31)
    end
    env.GetUserTeamID = function()
        if options.collectFailure then error(options.collectFailure) end
        return 10
    end
    env.GetCurrentDate = function()
        if options.dateFailure then error('Career date test failure') end
        return options.date or { year = 2026, month = 10, day = 13 }
    end
    env.GetPlayerName = function() return 'Fixture Player' end
    env.GetEventHandlers = function() return handlers end
    local nextHandlerId = 0
    env.AddEventHandler = function(_, fn)
        nextHandlerId = nextHandlerId + 1
        handlers[#handlers + 1] = { id = nextHandlerId, fn = fn }
    end
    env.RemoveEventHandler = function(_, id)
        for i, handler in ipairs(handlers) do if handler.id == id then table.remove(handlers, i); break end end
    end
    local function tableWith(values)
        local fields = {}
        for name, value in pairs(values) do fields[name] = { GetValue = function() return value end } end
        return {
            fields = fields, GetField = function(_, name) return fields[name] end,
            GetFirstRecord = function() return 1 end, GetNextValidRecord = function() return 0 end,
        }
    end
    local tables = {
        career_playercontract = tableWith({ playerid = 1, teamid = 10 }),
        cm_teamsheets = tableWith({ teamid = 10, playerid0 = 1 }),
        players = tableWith({ playerid = 1, birthdate = 150000, overallrating = 70, potential = 90, preferredposition1 = 25 }),
    }
    env.LE = { db = { GetTable = function(_, name) return tables[name] end } }
    env.require = function(name)
        if name == 'imports/external/json' then
            if options.importFailure then error('JSON module unavailable') end
            return {
                encode = function(value)
                    if options.encodeFailure then error('Encode failure') end
                    if value[1] and value[1].playerID and not options.realJSON then return options.body or '[snapshot]' end
                    return encode(value)
                end,
                decode = function(text)
                    if options.decodeFailure then error('Decode failure') end
                    assert(storage.decoded[text], 'Unknown/corrupt JSON fixture'); return copy(storage.decoded[text])
                end,
            }
        end
    end
    env.HTTP_POST_REQUEST = 1
    env.REQUEST = { new = function()
        return {
            SetMethod = function() end, SetUrl = function(self, v) self.url = v end,
            SetHeaders = function(self, v) self.headers = v end,
            SetBody = function(self, v) self.body = v end, SetTimeout = function(self, v) self.timeout = v end,
        }
    end }
    local uploadCount = 0
    local function respond(req)
        sent[#sent + 1] = req
        req.sentAt = now
        assert(req.headers['secret-key'] == secret)
        if req.url:find('/lua/errors', 1, true) then
            assert(req.timeout == 2000)
            emitted[#emitted + 1] = req.body
            if options.reportThrows then error('Reporter offline') end
            return { status_code = options.reportStatus or 200, text = 'saved' }
        end
        assert(req.timeout == 20000, 'Upload timeout is 20 seconds')
        uploadCount = uploadCount + 1
        if options.onUpload then options.onUpload(req, uploadCount) end
        if options.uploadThrows then error('Snapshot network failure') end
        local response = options.uploadResponses and options.uploadResponses[uploadCount]
        local results = {}
        for id in req.body:gmatch('"id":"([^"]+)"') do
            if not options.ackLimit or #results < options.ackLimit then
                local rejected = options.rejected and options.rejected[id]
                results[#results+1] = rejected and {id=id,success=false,status=rejected} or {id=id,success=true}
            end
        end
        return response or { status_code = options.uploadStatus or 200, text = encode(options.ackBody or { success = true, results = results }),
            header = options.headers, raw_header = options.rawHeaders, error = options.networkError }
    end
    env.HTTP = { send = function(_, req) return respond(req) end }
    if options.curl then
        env.REQUEST, env.HTTP, env.HTTP_POST_REQUEST = nil, nil, nil
        env.os.getenv = function() return 'C:\\Temp' end
        env.os.remove = function(path) files[path] = nil end
        local function configValue(config, name)
            return assert(config:match(name .. ' = "(.-)"')):gsub('\\(.)', '%1')
        end
        env.io.popen = function(command)
                assert(not command:find(secret, 1, true), 'curl command must not contain credentials')
                local configPath = assert(command:match('curl %-%-config "(.-)"'))
                local config = assert(files[configPath])
                local req = {
                    url = configValue(config, 'url'),
                    body = files[configValue(config, 'data%-binary'):sub(2)],
                    headers = { ['secret-key'] = secret },
                    timeout = assert(tonumber(config:match('max%-time = ([%d.]+)'))) * 1000,
                }
                assert(config:find('secret-key: ' .. secret, 1, true))
                local response = respond(req)
                files[configValue(config, 'output')] = response.text
                local headerPath = config:match('dump%-header = "(.-)"')
                if headerPath then files[configValue(config, 'dump%-header')] = response.raw_header or '' end
                return { read = function() return tostring(response.status_code) end, close = function() return true end }
            end
    end
    local function run(careerId)
        careerId = careerId or options.careerId
        local script = template:gsub('{{career%-id}}', careerId and tostring(careerId) or 'nil')
            :gsub('{{game%-version}}', tostring(version))
            :gsub('{{user%-secret%-key%-lua}}', function() return string.format('%q', secret) end)
            :gsub('{{post%-player%-url%-lua}}', function() return string.format('%q', options.apiURL or 'https://api.example.test') end)
            :gsub('{{playstyle%-catalog%-lua}}', '{}')
        assert(load(script, '@fc-career-top.lua', 't', env))()
    end
    local function reports()
        local result = {}
        for _, req in ipairs(sent) do if req.url:find('/lua/errors', 1, true) then result[#result + 1] = req end end
        return result
    end
    local function event(id)
        assert(handlers[1])
        for _, handler in ipairs(handlers) do handler.fn(nil, id, nil) end
    end
    local function uploads()
        local result = {}
        for _, req in ipairs(sent) do if not req.url:find('/lua/errors', 1, true) then result[#result + 1] = req end end
        return result
    end
    local function tracker()
        for key, value in pairs(env) do
            if key:match('^FC_CAREER_TOP_TRACKER') then return value end
        end
    end
    return { env = env, run = run, tracker = tracker, reports = reports, event = event, logs = logs, sent = sent,
        files = files, storage = storage, uploads = uploads, handlers = handlers, tick = function(seconds) now = now + seconds end }
end

-- Boot in the main menu, then load the bound save or a different career.
for _, version in ipairs({24, 25, 26, 27}) do
    local manual = fixture(version, { careerId = 171 })
    manual.run()
    assert(#manual.uploads() == 1, 'Manual execution binds and uploads the open career')

    local options = { careerId = 171, outsideCareer = true, storage = manual.storage, body = '[new session]' }
    local automatic = fixture(version, options)
    automatic.run()
    assert(#automatic.handlers == 1 and #automatic.sent == 0, 'Autorun listens without reading the career in the main menu')
    automatic.event(1)
    options.outsideCareer, options.saveUID = false, string.rep('b', 31)
    automatic.event(3); automatic.event(5); automatic.run()
    assert(#automatic.sent == 0, 'An unrelated save cannot upload to the bound website career')
    automatic.event(1)
    options.saveUID = nil
    automatic.event(2)
    assert(#automatic.uploads() == 1, 'The bound save uploads on first entering the hub')
    automatic.event(3); automatic.event(5)
    assert(#automatic.uploads() == 1, 'The same snapshot is not sent twice')

    local unboundOptions = { careerId = 172, outsideCareer = true, storage = manual.storage }
    local unbound = fixture(version, unboundOptions)
    unbound.run()
    unboundOptions.outsideCareer = false
    unbound.event(2); unbound.event(5)
    assert(#unbound.sent == 0, 'An unbound autorun cannot claim the first save the user loads')
    unbound.run()
    assert(#unbound.handlers == 1 and #unbound.uploads() == 1, 'Manual execution can bind after autorun')
end

-- Two installed files in one Live Editor session listen independently.
local twoOptions = { careerId = 171 }
local two = fixture(27, twoOptions)
two.run()
twoOptions.saveUID = string.rep('b', 31)
two.run(172)
assert(#two.uploads() == 2 and #two.handlers == 2)
local bootOptions = { careerId = 171, outsideCareer = true, storage = two.storage }
local boot = fixture(27, bootOptions)
boot.run(); boot.run(172); boot.run(172)
assert(#boot.handlers == 2)
bootOptions.outsideCareer = false
boot.event(3)
assert(#boot.uploads() == 1 and boot.uploads()[1].url:find('&careerId=171', 1, true))
boot.event(1)
bootOptions.saveUID = string.rep('b', 31)
boot.event(2)
assert(#boot.uploads() == 2 and boot.uploads()[2].url:find('&careerId=172', 1, true))

-- Network failures persist until the next regular upload; no timed requests.
local offlineOptions = { uploadThrows = true, careerId = 171 }
local queued = fixture(25, offlineOptions); queued.run()
assert(#queued.reports() == 0 and #queued.logs == 1)
assert(#queued.uploads() == 1 and not queued.tracker().uploading)
queued.tick(10000); queued.event(99); queued.event(4)
assert(#queued.uploads() == 1, 'No timed retries on unrelated/day events')
local persisted = false
for _, value in pairs(queued.files) do
    assert(not value:find(secret,1,true), 'Local cache never stores credentials')
    if value:find('[snapshot]',1,true) then persisted = true end
end
assert(persisted, 'An unacknowledged snapshot is written locally')
offlineOptions.uploadThrows = false; offlineOptions.body = '[next snapshot]'
offlineOptions.date = {year=2026,month=10,day=20}
queued.event(5)
assert(#queued.uploads() == 2 and #queued.reports() == 0)
assert(queued.uploads()[2].body:find('[snapshot]',1,true) and queued.uploads()[2].body:find('[next snapshot]',1,true),
    'The next regular request carries failed and current snapshots together')
assert(#queued.logs == 1, 'Recovery stays silent')
queued.event(5); assert(#queued.uploads() == 2, 'Successful acknowledgment clears the batch')

-- Simulate a fresh Lua VM using only the on-disk files and JSON boundary.
local savedOptions = {uploadStatus=503,careerId=171}
local first = fixture(25,savedOptions); first.run()
local restarted = fixture(25,{storage=first.storage,careerId=171,body='[after restart]',date={year=2026,month=10,day=21}})
restarted.run()
assert(restarted.uploads()[1].body:find('[snapshot]',1,true) and restarted.uploads()[1].body:find('[after restart]',1,true),
    'The local queue survives a fresh script/game session')
local separate = fixture(25,{storage=first.storage,careerId=172}); separate.run()
assert(not separate.uploads()[1].body:find('[after restart]',1,true), 'Careers never mix queues')
local separateGame = fixture(26,{storage=first.storage,careerId=171}); separateGame.run()
assert(not separateGame.uploads()[1].body:find('[after restart]',1,true), 'Game versions never mix queues')
local isolated = fixture(25,{uploadStatus=503,careerId=191,body='[private backlog]'}); isolated.run()
for _, config in ipairs({
    {careerId=192}, {careerId=191,secret='fct-'..string.rep('b',64)}, {careerId=191,apiURL='https://other.example.test'},
}) do
    config.storage, config.body = isolated.storage, '[separate destination]'
    local f=fixture(25,config); f.run()
    assert(not f.uploads()[1].body:find('[private backlog]',1,true), 'A pending queue cannot leak across API/account/career partitions')
end
local otherVersion=fixture(26,{storage=isolated.storage,careerId=191,body='[another version]'}); otherVersion.run()
assert(not otherVersion.uploads()[1].body:find('[private backlog]',1,true))

local partialOptions = {uploadStatus=503}
local partial = fixture(27,partialOptions); partial.run()
partialOptions.body='[second]'; partial.event(5)
partialOptions.uploadStatus=200; partialOptions.ackLimit=1; partial.event(5)
partialOptions.ackLimit=nil; partialOptions.body='[third]'; partial.event(5)
local body=partial.uploads()[4].body
assert(not body:find('[snapshot]',1,true) and body:find('[second]',1,true) and body:find('[third]',1,true),
    'Only explicitly acknowledged entries are removed')
local badAckOptions={ackBody={success=true}}
local badAck=fixture(25,badAckOptions); badAck.run(); badAckOptions.ackBody=nil; badAckOptions.body='[new]'; badAck.event(5)
assert(badAck.uploads()[2].body:find('[snapshot]',1,true), 'A malformed acknowledgment never clears the queue')
local unknownOptions={ackBody={success=true,results={{id='unrequested-id',success=true}}}}
local unknown=fixture(25,unknownOptions); unknown.run(); unknownOptions.ackBody=nil; unknownOptions.body='[new]'; unknown.event(5)
assert(unknown.uploads()[2].body:find('[snapshot]',1,true), 'Unrequested receipt IDs never clear queued data')
local quarantineOptions={uploadStatus=503}; local quarantine=fixture(25,quarantineOptions); quarantine.run()
local rejectedId=assert(quarantine.uploads()[1].body:match('"id":"([^"]+)"'))
quarantineOptions.uploadStatus=200; quarantineOptions.body='[valid later]'; quarantineOptions.rejected={[rejectedId]=409}; quarantine.event(5)
quarantineOptions.body='[latest]'; quarantine.event(5)
assert(not quarantine.uploads()[3].body:find('[snapshot]',1,true), 'A permanently rejected snapshot is excluded from future sends')
local quarantined=false
for _, value in pairs(quarantine.files) do
    if value:find('[snapshot]',1,true) and value:find('"blocked":true',1,true) then quarantined=true end
end
assert(quarantined, 'Permanent rejection quarantines data locally instead of discarding it')
for _, status in ipairs({400,401,403,404,409,413,422}) do
    local o={uploadStatus=status}; local f=fixture(25,o); f.run(); f.event(5)
    assert(#f.uploads()==1 and #f.reports()==0, 'Permanent request failures are not automatically retried')
    o.uploadStatus=200; o.body='[changed snapshot]'; f.event(5)
    assert(#f.uploads()==2 and not f.uploads()[2].body:find('[snapshot]',1,true))
end

for _, status in ipairs({0,408,429,500,502,503,504}) do
    local o={uploadStatus=status}; local f=fixture(25,o); f.run()
    f.tick(1000); f.event(99); assert(#f.uploads()==1 and #f.reports()==0)
    o.uploadStatus=200; o.body='[later]'; f.event(5)
    assert(f.uploads()[2].body:find('[snapshot]',1,true) and #f.reports()==0)
end
for _, headers in ipairs({
    {['Retry-After']='90'},
    {['Retry-After']='Tue, 29 Feb 2000 00:00:30 GMT',Date='Mon, 28 Feb 2000 23:59:00 GMT'},
}) do
    local o={uploadStatus=429,headers=headers}; local f=fixture(25,o); f.run()
    f.tick(89); o.body='[during hold]'; f.event(5); assert(#f.uploads()==1)
    f.tick(1); o.uploadStatus=200; f.event(5)
    assert(#f.uploads()==2 and f.uploads()[2].body:find('[during hold]',1,true), 'Retry-After delays sends without losing new snapshots')
end
local held=fixture(25,{uploadStatus=429,headers={['Retry-After']='90'},careerId=221}); held.run()
local heldRestart=fixture(25,{storage=held.storage,careerId=221,body='[while held]'}); heldRestart.run()
assert(#heldRestart.uploads()==0, 'Retry-After survives restarting the script')
heldRestart.tick(90); heldRestart.event(5); assert(#heldRestart.uploads()==1)
local curlHoldOptions={curl=true,uploadStatus=429,rawHeaders='HTTP/1.1 429 Busy\r\nRetry-After: 60\r\n\r\n'}
local curlHeld=fixture(24,curlHoldOptions); curlHeld.run()
curlHeld.tick(59); curlHeld.event(5); assert(#curlHeld.uploads()==1)
curlHeld.tick(1); curlHoldOptions.uploadStatus=200; curlHeld.event(5)
assert(#curlHeld.uploads()==2, 'Legacy curl honors response headers without extra requests')
local loadOptions={uploadStatus=503}; local loading=fixture(25,loadOptions); loading.run()
loading.event(1); loading.tick(100); loading.event(99); assert(#loading.uploads()==1)
loadOptions.uploadStatus=200; loadOptions.body='[loaded]'; loading.event(3)
assert(loading.uploads()[2].body:find('[snapshot]',1,true), 'Loading cancels requests but retains durable unacknowledged data')
local old=loading.handlers[1].fn; loading.run(); local count=#loading.uploads(); old(nil,5,nil)
assert(#loading.uploads()==count and #loading.handlers==1, 'Replaced callbacks cannot send old queues')
local duringLoad
duringLoad=fixture(25,{onUpload=function(_,n) if n==1 then duringLoad.event(1) end end}); duringLoad.run()
duringLoad.event(3)
assert(#duringLoad.uploads()==2, 'An in-flight acknowledgment after load preparation cannot discard the durable task')
local nested
nested=fixture(25,{onUpload=function() nested.event(5) end}); nested.run()
assert(#nested.uploads()==1, 'Nested career callbacks do not start concurrent uploads')

for _, failure in ipairs({'cacheWriteFailure','cacheCloseFailure'}) do
    local o={[failure]=true,uploadStatus=503}; local f=fixture(25,o); f.run()
    o[failure]=false; o.uploadStatus=200; o.body='[recovered]'; f.event(5)
    assert(f.uploads()[2].body:find('[snapshot]',1,true), 'Cache write failure retains the in-memory backlog')
end
local memoryOptions={cacheWriteFailure=true,uploadStatus=503}; local memory=fixture(25,memoryOptions); memory.run()
memoryOptions.body='[after re-execution]'; memory.run()
assert(memory.uploads()[2].body:find('[snapshot]',1,true), 'Re-executing the tracker preserves its in-memory fallback if disk writes failed')
-- Corrupt the newest slot; the previous valid generation remains recoverable.
local corruptOptions={uploadStatus=503,careerId=181}; local corrupt=fixture(25,corruptOptions); corrupt.run()
corruptOptions.body='[second disk snapshot]'; corrupt.event(5)
local newestPath,newestGeneration
for path,text in pairs(corrupt.files) do
    local data=corrupt.storage.decoded[text]
    if data and (not newestGeneration or data.generation>newestGeneration) then newestPath,newestGeneration=path,data.generation end
end
assert(newestPath); corrupt.files[newestPath]='truncated'
local recovered=fixture(25,{storage=corrupt.storage,careerId=181,body='[after corrupt]'}); recovered.run()
assert(recovered.uploads()[1].body:find('[snapshot]',1,true), 'A corrupt latest cache slot falls back to the previous slot')
local cappedOptions={uploadStatus=503}; local capped=fixture(25,cappedOptions); capped.run()
for i=2,6 do cappedOptions.body='[snapshot '..i..']'; capped.event(5) end
local ids=0; for _ in capped.uploads()[6].body:gmatch('"id":"') do ids=ids+1 end
assert(ids==4, 'A single upload batch contains at most four snapshots')
for _, value in pairs(capped.files) do assert(not value:find(secret,1,true)) end
local queueLimitOptions={uploadStatus=503}; local queueLimit=fixture(25,queueLimitOptions); queueLimit.run()
for i=2,257 do queueLimitOptions.body='[queued '..i..']'; queueLimit.event(5) end
assert(#queueLimit.tracker().outbox.entries==256 and queueLimit.tracker().cacheError,
    'A full queue preserves existing entries and reports its local capacity state')
assert(queueLimit.uploads()[257].body:find('[snapshot]',1,true), 'Capacity limits never evict the oldest unacknowledged entry')
local byteSeed=fixture(25,{uploadStatus=503,careerId=201}); byteSeed.run()
local seedPath,seed
for path,text in pairs(byteSeed.files) do if byteSeed.storage.decoded[text] then seedPath,seed=path,copy(byteSeed.storage.decoded[text]) end end
seed.entries={}
for i=1,16 do seed.entries[i]={id='seed-entry-'..i,date='2026-10-13',body=string.rep('x',1024*1024-256)} end
local seedText=encodeJSON(seed); byteSeed.storage.decoded[seedText]=copy(seed); byteSeed.files[seedPath]=seedText
local bytes=fixture(25,{storage=byteSeed.storage,careerId=201,uploadStatus=503,body=string.rep('y',6000)}); bytes.run()
assert(#bytes.tracker().outbox.entries==16 and bytes.tracker().cacheError,
    'The byte budget is enforced independently of the entry count')
assert(#bytes.uploads()[1].body<=1024*1024, 'The envelope stays below the backend 1 MB request limit')


for _, version in ipairs({24,25,26,27}) do
    local f = fixture(version); f.run()
    assert(#f.reports() == 0 and #f.sent == 1)
    f.event(5); assert(#f.sent == 1, 'Successful snapshot still deduplicates')
    f.run(); assert(#f.tracker().handlerIDs == 1)
end
local bound = fixture(27, { careerId = 171 }); bound.run()
assert(bound.sent[1].url:find('&careerId=171', 1, true), 'Script uploads stay bound to the chosen career')
assert(bound.sent[1].url:find('&scriptVersion=2026.11.28.1', 1, true))
assert(bound.sent[1].url:find('&editorVersion=v27.1.0', 1, true))
local boundError=fixture(27, {careerId=171,collectFailure='Bound diagnostic'});boundError.run()
assert(boundError.reports()[1].body:find('"careerId":171',1,true))
local options = { collectFailure = 'fixture secret ' .. secret .. '\nC:\\Users\\private-name\\script.lua https://user:pass@example.test/path?token=private-query' }
local f = fixture(25, options); f.run()
assert(#f.reports() == 1)
assert(f.reports()[1].body:find('"stage":"snapshot.collect"', 1, true))
assert(f.reports()[1].body:find('stack traceback', 1, true))
assert(not f.reports()[1].body:find(secret, 1, true))
assert(not f.reports()[1].body:find('private-name', 1, true))
assert(not f.reports()[1].body:find('private-query', 1, true))
f.event(5); f.run(); assert(#f.reports() == 1, 'Dedupe survives re-executing the script')
f.tick(301); f.event(5); assert(#f.reports() == 2)
options.collectFailure = nil; f.event(5)
assert(f.tracker().lastBody == '[snapshot]' and not f.tracker().uploading)
options.dateFailure = true; f.event(4)
assert(f.reports()[3].body:find('"eventId":4', 1, true))

local imported = fixture(26, { importFailure = true }); imported.run()
assert(#imported.reports() == 1 and imported.reports()[1].body:find('initialization.imports', 1, true))
local response = fixture(27, { uploadStatus = 503 }); response.run()
assert(#response.reports()==0)
local decode = fixture(24, { decodeFailure = true }); decode.run(); assert(#decode.reports() == 0)
local encode = fixture(25, { encodeFailure = true }); encode.run()
assert(encode.reports()[1].body:find('snapshot.encode', 1, true))
local network = fixture(25, { uploadThrows = true }); network.run()
assert(#network.reports()==0)
local offlineOptions = { collectFailure = 'Collect error', reportThrows = true }
local offline = fixture(25, offlineOptions); offline.run()
offlineOptions.collectFailure = 'Different error'; offline.event(5)
assert(#offline.reports() == 1 and not offline.tracker().uploading, 'No recursive reporting')
offlineOptions.collectFailure = nil; offline.event(5)
assert(offline.tracker().lastBody == '[snapshot]', 'Upload recovers despite diagnostic failure')
local cappedOptions = { collectFailure = 'Error 1' }
local capped = fixture(25, cappedOptions); capped.run()
for i = 2, 30 do cappedOptions.collectFailure = 'Error ' .. i; capped.event(5) end
assert(#capped.reports() == 20, 'Hourly cap')
local outside = fixture(25, { outsideCareer = true }); outside.run(); assert(#outside.sent == 0)
local unicode = fixture(26, { collectFailure = string.rep('球', 2000) }); unicode.run()
assert(utf8.len(unicode.reports()[1].body), 'Truncation preserves UTF-8')
local noDebug = fixture(25, { collectFailure = 'No debug library' }); noDebug.env.debug = false; noDebug.run()
assert(#noDebug.reports() == 1)
local curl = fixture(24, { curl = true, uploadStatus = 503 }); curl.run()
assert(#curl.reports()==0)
for path in pairs(curl.files) do assert(path:find('outbox',1,true), 'curl cleans transport temporary files') end
local curlOK = fixture(25, { curl = true }); curlOK.run()
assert(#curlOK.reports() == 0 and curlOK.tracker().lastBody == '[snapshot]')
for path in pairs(curlOK.files) do assert(path:find('outbox',1,true)) end
local curlWrite = fixture(25, { curl = true, curlWriteFailure = true }); curlWrite.run()
assert(not curlWrite.tracker().uploading)
for _, payload in ipairs(emitted) do io.write(payload, '\n') end
-- Independently parse real request/cache JSON in Node instead of accepting only
-- the fixture decoder's object mapping.
local protocolOptions={realJSON=true,uploadStatus=503,careerId=301}
local protocol=fixture(25,protocolOptions); protocol.run()
protocolOptions.date={year=2026,month=10,day=20}; protocol.event(5)
local reboot=fixture(25,{realJSON=true,uploadStatus=503,careerId=301,storage=protocol.storage,date={year=2026,month=10,day=27}})
reboot.run()
local cacheFiles={}
for path, body in pairs(reboot.files) do
    if path:find('outbox', 1, true) then cacheFiles[#cacheFiles+1]={path=path,body=body} end
end
io.write(encodeJSON({kind='snapshot-protocol',packet=reboot.uploads()[1].body,files=cacheFiles}), '\n')
