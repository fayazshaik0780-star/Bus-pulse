import {describe,it,expect} from 'vitest';import {validateStop,validateTrip} from './validation';import {seedFleet} from '../services/demoStore';
describe('contract validation',()=>{
 it('rejects invalid coordinates',()=>expect(()=>validateStop({id:'s',name:'Test',latitude:91,longitude:0})).toThrow());
 it('accepts valid coordinates',()=>expect(()=>validateStop({id:'s',name:'Test',latitude:12.9,longitude:77.5})).not.toThrow());
 it('rejects conflicting assignments',()=>{const fleet=seedFleet();expect(()=>validateTrip({...fleet.trips[0],id:'new',status:'SCHEDULED'},fleet)).toThrow('already has')});
 it('accepts eligible assignment',()=>{const fleet=seedFleet();expect(()=>validateTrip({...fleet.trips[0],id:'new',busId:'b4',driverId:'d3',status:'SCHEDULED'},fleet)).not.toThrow()});
});
